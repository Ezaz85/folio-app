import { STORAGE_KEYS } from '../constants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { WALLET_CODES } from '../types';
import type {
  Budget,
  CategoryCode,
  Lang,
  NumeralMode,
  RecurringRule,
  Settings,
  Snapshot,
  Transaction,
  Wallet,
  WalletCode,
} from '../types';
import { createDefaultSnapshot } from '../utils/sampleData';

function uid(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ============================================================================
 * Row Mappers (Supabase snake_case <-> App camelCase)
 * ============================================================================ */

interface DbTransaction {
  id: string;
  user_id?: string;
  type: Transaction['type'];
  amount: number | string;
  category_code: CategoryCode | null;
  tag: Transaction['tag'];
  wallet_code: WalletCode;
  to_wallet_code: WalletCode | null;
  source: string | null;
  note: string | null;
  is_auto: boolean;
  rule_id: string | null;
  dedupe_key: string | null;
  occurred_at: string;
  created_at: string;
  updated_at: string;
}

interface DbWallet {
  id: string;
  code: WalletCode;
  opening_balance: number | string;
  updated_at: string;
}

interface DbBudget {
  id: string;
  category_code: CategoryCode;
  monthly_limit: number | string;
  updated_at: string;
}

interface DbRule {
  id: string;
  title: string;
  type: RecurringRule['type'];
  amount: number | string;
  category_code: CategoryCode | null;
  tag: RecurringRule['tag'];
  wallet_code: WalletCode;
  source: string | null;
  frequency: RecurringRule['frequency'];
  day_of_period: number;
  mode: RecurringRule['mode'];
  is_active: boolean;
  last_processed_date: string | null;
  skipped_periods: string[] | null;
  created_at: string;
  updated_at: string;
}

interface DbSettings {
  user_id: string;
  lang: Lang;
  numeral_mode: NumeralMode;
  overall_monthly_budget: number | string;
  last_backup_at: string | null;
  nightly_reminder_enabled: boolean;
  nightly_reminder_time: string;
  updated_at: string;
}

const fromDbTx = (r: DbTransaction): Transaction => ({
  id: r.id,
  type: r.type,
  amount: Number(r.amount),
  categoryCode: r.category_code,
  tag: r.tag,
  walletCode: r.wallet_code,
  toWalletCode: r.to_wallet_code,
  source: r.source,
  note: r.note,
  isAuto: Boolean(r.is_auto),
  ruleId: r.rule_id,
  dedupeKey: r.dedupe_key,
  occurredAt: r.occurred_at,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toDbTx = (tx: Transaction, userId: string) => ({
  id: tx.id,
  user_id: userId,
  type: tx.type,
  amount: tx.amount,
  category_code: tx.categoryCode,
  tag: tx.tag,
  wallet_code: tx.walletCode,
  to_wallet_code: tx.toWalletCode,
  source: tx.source,
  note: tx.note,
  is_auto: tx.isAuto,
  rule_id: tx.ruleId,
  dedupe_key: tx.dedupeKey,
  occurred_at: tx.occurredAt,
});

const fromDbWallet = (r: DbWallet): Wallet => ({
  id: r.id,
  code: r.code,
  openingBalance: Number(r.opening_balance),
  updatedAt: r.updated_at,
});

const fromDbBudget = (r: DbBudget): Budget => ({
  id: r.id,
  categoryCode: r.category_code,
  monthlyLimit: Number(r.monthly_limit),
  updatedAt: r.updated_at,
});

const fromDbRule = (r: DbRule): RecurringRule => ({
  id: r.id,
  title: r.title,
  type: r.type,
  amount: Number(r.amount),
  categoryCode: r.category_code,
  tag: r.tag,
  walletCode: r.wallet_code,
  source: r.source,
  frequency: r.frequency,
  dayOfPeriod: r.day_of_period,
  mode: r.mode,
  isActive: Boolean(r.is_active),
  lastProcessedDate: r.last_processed_date,
  skippedPeriods: r.skipped_periods ?? [],
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toDbRule = (r: RecurringRule, userId: string) => ({
  id: r.id,
  user_id: userId,
  title: r.title,
  type: r.type,
  amount: r.amount,
  category_code: r.categoryCode,
  tag: r.tag,
  wallet_code: r.walletCode,
  source: r.source,
  frequency: r.frequency,
  day_of_period: r.dayOfPeriod,
  mode: r.mode,
  is_active: r.isActive,
  last_processed_date: r.lastProcessedDate,
  skipped_periods: r.skippedPeriods,
});

const fromDbSettings = (r: DbSettings): Settings => ({
  lang: r.lang === 'en' ? 'en' : 'bn',
  numeralMode: r.numeral_mode === 'bn' ? 'bn' : 'en',
  overallMonthlyBudget: Number(r.overall_monthly_budget) || 0,
  lastBackupAt: r.last_backup_at,
  nightlyReminderEnabled: Boolean(r.nightly_reminder_enabled),
  nightlyReminderTime: r.nightly_reminder_time || '21:00',
  updatedAt: r.updated_at,
});

/* ============================================================================
 * Local Snapshot Cache
 * ============================================================================ */

export function readCachedSnapshot(userId: string | null): Snapshot | null {
  try {
    const key = userId ? STORAGE_KEYS.cloudCache(userId) : STORAGE_KEYS.localData;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as Snapshot;
  } catch {
    return null;
  }
}

export function writeCachedSnapshot(userId: string | null, snapshot: Snapshot): void {
  try {
    const key = userId ? STORAGE_KEYS.cloudCache(userId) : STORAGE_KEYS.localData;
    localStorage.setItem(key, JSON.stringify(snapshot));
  } catch {
    // ignore quota errors
  }
}

/* ============================================================================
 * Repository Operations (Cloud + Local Fallback)
 * ============================================================================ */

export async function loadSnapshot(userId: string | null): Promise<{ snapshot: Snapshot; fromCache: boolean }> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    const existing = readCachedSnapshot(null);
    if (existing) return { snapshot: ensureWallets(existing), fromCache: false };
    const fresh = createDefaultSnapshot();
    writeCachedSnapshot(null, fresh);
    return { snapshot: fresh, fromCache: false };
  }

  try {
    // Idempotent bootstrap of default wallets & settings on first login
    const [settingsRes, walletsRes, budgetsRes, rulesRes, txRes] = await Promise.all([
      supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('wallets').select('*').eq('user_id', userId),
      supabase.from('budgets').select('*').eq('user_id', userId),
      supabase.from('recurring_rules').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from('transactions').select('*').eq('user_id', userId).order('occurred_at', { ascending: false }),
    ]);

    if (settingsRes.error) throw settingsRes.error;
    if (walletsRes.error) throw walletsRes.error;
    if (budgetsRes.error) throw budgetsRes.error;
    if (rulesRes.error) throw rulesRes.error;
    if (txRes.error) throw txRes.error;

    let settings: Settings;
    if (!settingsRes.data) {
      const defaults = createDefaultSnapshot();
      const { data: insertedSettings, error: sErr } = await supabase
        .from('user_settings')
        .upsert(
          {
            user_id: userId,
            lang: defaults.settings.lang,
            numeral_mode: defaults.settings.numeralMode,
            overall_monthly_budget: defaults.settings.overallMonthlyBudget,
            nightly_reminder_enabled: defaults.settings.nightlyReminderEnabled,
            nightly_reminder_time: defaults.settings.nightlyReminderTime,
          },
          { onConflict: 'user_id' }
        )
        .select('*')
        .single();
      if (sErr) throw sErr;
      settings = fromDbSettings(insertedSettings as DbSettings);
    } else {
      settings = fromDbSettings(settingsRes.data as DbSettings);
    }

    let wallets = ((walletsRes.data || []) as DbWallet[]).map(fromDbWallet);
    const missingCodes = WALLET_CODES.filter((c) => !wallets.some((w) => w.code === c));
    if (missingCodes.length > 0) {
      const rows = missingCodes.map((code) => ({ user_id: userId, code, opening_balance: 0 }));
      const { data: insertedWallets, error: wErr } = await supabase
        .from('wallets')
        .upsert(rows, { onConflict: 'user_id,code', ignoreDuplicates: true })
        .select('*');
      if (wErr) throw wErr;
      const allWallets = [...wallets, ...((insertedWallets || []) as DbWallet[]).map(fromDbWallet)];
      wallets = WALLET_CODES.map((c) => allWallets.find((w) => w.code === c)!).filter(Boolean);
    }

    const snap: Snapshot = ensureWallets({
      transactions: ((txRes.data || []) as DbTransaction[]).map(fromDbTx),
      wallets,
      budgets: ((budgetsRes.data || []) as DbBudget[]).map(fromDbBudget),
      rules: ((rulesRes.data || []) as DbRule[]).map(fromDbRule),
      settings,
    });

    writeCachedSnapshot(userId, snap);
    return { snapshot: snap, fromCache: false };
  } catch (err) {
    const cached = readCachedSnapshot(userId);
    if (cached) {
      return { snapshot: ensureWallets(cached), fromCache: true };
    }
    throw err;
  }
}

function ensureWallets(snap: Snapshot): Snapshot {
  const now = new Date().toISOString();
  const map = new Map(snap.wallets.map((w) => [w.code, w]));
  const wallets: Wallet[] = WALLET_CODES.map(
    (code) => map.get(code) || { id: uid(), code, openingBalance: 0, updatedAt: now }
  );
  return { ...snap, wallets };
}

export async function syncUpsertTransaction(userId: string | null, tx: Transaction): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase.from('transactions').upsert(toDbTx(tx, userId), { onConflict: 'id' });
  if (error) throw error;
}

export async function syncInsertAutoTransactions(
  userId: string | null,
  txs: Transaction[]
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId || txs.length === 0) return;
  // Use onConflict user_id,dedupe_key with ignoreDuplicates so cross-device catch-up is atomic & idempotent
  const { error } = await supabase
    .from('transactions')
    .upsert(
      txs.map((tx) => toDbTx(tx, userId)),
      { onConflict: 'user_id,dedupe_key', ignoreDuplicates: true }
    );
  if (error) throw error;
}

export async function syncDeleteTransaction(userId: string | null, id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase.from('transactions').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}

export async function syncUpdateWallet(userId: string | null, wallet: Wallet): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase
    .from('wallets')
    .upsert(
      { user_id: userId, code: wallet.code, opening_balance: wallet.openingBalance },
      { onConflict: 'user_id,code' }
    );
  if (error) throw error;
}

export async function syncUpsertRule(userId: string | null, rule: RecurringRule): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase.from('recurring_rules').upsert(toDbRule(rule, userId), { onConflict: 'id' });
  if (error) throw error;
}

export async function syncDeleteRule(userId: string | null, ruleId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase.from('recurring_rules').delete().eq('id', ruleId).eq('user_id', userId);
  if (error) throw error;
}

export async function syncUpsertBudgets(
  userId: string | null,
  budgets: Budget[],
  overallMonthlyBudget: number
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error: sErr } = await supabase
    .from('user_settings')
    .upsert({ user_id: userId, overall_monthly_budget: overallMonthlyBudget }, { onConflict: 'user_id' });
  if (sErr) throw sErr;

  if (budgets.length > 0) {
    const { error: bErr } = await supabase
      .from('budgets')
      .upsert(
        budgets.map((b) => ({
          user_id: userId,
          category_code: b.categoryCode,
          monthly_limit: b.monthlyLimit,
        })),
        { onConflict: 'user_id,category_code' }
      );
    if (bErr) throw bErr;
  }
}

export async function syncSettings(userId: string | null, settings: Settings): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase.from('user_settings').upsert(
    {
      user_id: userId,
      lang: settings.lang,
      numeral_mode: settings.numeralMode,
      overall_monthly_budget: settings.overallMonthlyBudget,
      last_backup_at: settings.lastBackupAt,
      nightly_reminder_enabled: settings.nightlyReminderEnabled,
      nightly_reminder_time: settings.nightlyReminderTime,
    },
    { onConflict: 'user_id' }
  );
  if (error) throw error;
}

export async function syncFullImport(userId: string | null, snap: Snapshot): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) return;

  await syncSettings(userId, snap.settings);

  for (const w of snap.wallets) {
    await syncUpdateWallet(userId, w);
  }

  await syncUpsertBudgets(userId, snap.budgets, snap.settings.overallMonthlyBudget);

  if (snap.rules.length > 0) {
    const { error: rErr } = await supabase
      .from('recurring_rules')
      .upsert(
        snap.rules.map((r) => toDbRule(r, userId)),
        { onConflict: 'id' }
      );
    if (rErr) throw rErr;
  }

  if (snap.transactions.length > 0) {
    const { error: tErr } = await supabase
      .from('transactions')
      .upsert(
        snap.transactions.map((tx) => toDbTx(tx, userId)),
        { onConflict: 'id' }
      );
    if (tErr) throw tErr;
  }
}
