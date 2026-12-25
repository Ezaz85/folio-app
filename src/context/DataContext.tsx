import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import * as repo from '../services/repository';
import { CATEGORY_CODES } from '../types';
import type {
  Budget,
  CategoryCode,
  PendingItem,
  RecurringRule,
  Settings,
  Snapshot,
  Transaction,
  TxDraft,
  WalletCode,
} from '../types';
import { toLocalDateKey } from '../utils/format';
import { runRecurringCatchUp } from '../utils/recurring';
import { createDefaultSnapshot, createSampleSeed } from '../utils/sampleData';
import { useAuth } from './AuthContext';

export type SyncState = 'local' | 'synced' | 'syncing' | 'offline';

export interface ToastState {
  id: number;
  message: string;
  kind: 'ok' | 'err';
}

function uid(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

interface DataContextValue {
  snapshot: Snapshot;
  loading: boolean;
  syncState: SyncState;
  pendingItems: PendingItem[];
  toast: ToastState | null;
  showToast: (message: string, kind?: 'ok' | 'err') => void;
  refresh: () => Promise<void>;
  saveTransaction: (draft: TxDraft, pendingItem?: PendingItem | null) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  approvePending: (item: PendingItem) => Promise<void>;
  skipPending: (item: PendingItem) => Promise<void>;
  updateWalletOpeningBalance: (code: WalletCode, openingBalance: number) => Promise<void>;
  saveRule: (
    ruleInput: Omit<RecurringRule, 'id' | 'createdAt' | 'updatedAt' | 'lastProcessedDate' | 'skippedPeriods'> & {
      id?: string;
    },
    runNow?: boolean
  ) => Promise<void>;
  toggleRule: (ruleId: string) => Promise<void>;
  deleteRule: (ruleId: string) => Promise<void>;
  saveBudgets: (overallMonthlyBudget: number, categoryLimits: Record<CategoryCode, number>) => Promise<void>;
  updateSettings: (partial: Partial<Settings>) => Promise<void>;
  markBackupDone: () => Promise<void>;
  importBackup: (imported: Snapshot) => Promise<void>;
  loadDemoData: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isCloudMode } = useAuth();
  const { lang, numeralMode, setLang, setNumeralMode, t } = useLanguage();
  const userId = isCloudMode ? user?.id ?? null : null;

  const [snapshot, setSnapshot] = useState<Snapshot>(() => createDefaultSnapshot(lang, numeralMode));
  const [loading, setLoading] = useState<boolean>(true);
  const [syncState, setSyncState] = useState<SyncState>(isCloudMode ? 'syncing' : 'local');
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  const lastCatchUpDateRef = useRef<string>('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, kind: 'ok' | 'err' = 'ok') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, kind });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const persistLocal = useCallback(
    (next: Snapshot) => {
      snapshotRef.current = next;
      setSnapshot(next);
      repo.writeCachedSnapshot(userId, next);
    },
    [userId]
  );

  const applyCatchUp = useCallback(
    async (baseSnap: Snapshot, activeUserId: string | null) => {
      const todayKey = toLocalDateKey(new Date());
      lastCatchUpDateRef.current = todayKey;

      const { newAutoTransactions, pendingConfirmations, ruleUpdates } = runRecurringCatchUp(
        baseSnap.rules,
        baseSnap.transactions,
        todayKey
      );

      setPendingItems(pendingConfirmations);

      if (newAutoTransactions.length === 0 && ruleUpdates.length === 0) {
        return baseSnap;
      }

      const now = new Date().toISOString();
      const insertedTxs: Transaction[] = newAutoTransactions.map((item) => ({
        ...item,
        id: uid(),
        createdAt: now,
        updatedAt: now,
      }));

      const ruleUpdateMap = new Map(ruleUpdates.map((u) => [u.ruleId, u.lastProcessedDate]));
      const nextRules = baseSnap.rules.map((r) =>
        ruleUpdateMap.has(r.id) ? { ...r, lastProcessedDate: ruleUpdateMap.get(r.id)!, updatedAt: now } : r
      );

      const nextSnap: Snapshot = {
        ...baseSnap,
        transactions: [...insertedTxs, ...baseSnap.transactions].sort((a, b) =>
          b.occurredAt.localeCompare(a.occurredAt)
        ),
        rules: nextRules,
      };

      snapshotRef.current = nextSnap;
      setSnapshot(nextSnap);
      repo.writeCachedSnapshot(activeUserId, nextSnap);

      if (activeUserId) {
        try {
          if (insertedTxs.length > 0) {
            await repo.syncInsertAutoTransactions(activeUserId, insertedTxs);
          }
          for (const upd of ruleUpdates) {
            const rule = nextRules.find((r) => r.id === upd.ruleId);
            if (rule) await repo.syncUpsertRule(activeUserId, rule);
          }
        } catch {
          setSyncState('offline');
        }
      }

      return nextSnap;
    },
    []
  );

  const loadAll = useCallback(async () => {
    if (isCloudMode && !userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setSyncState(isCloudMode ? 'syncing' : 'local');
    try {
      const { snapshot: loaded, fromCache } = await repo.loadSnapshot(userId);
      setLang(loaded.settings.lang);
      setNumeralMode(loaded.settings.numeralMode);
      persistLocal(loaded);
      setSyncState(!isCloudMode ? 'local' : fromCache ? 'offline' : 'synced');
      await applyCatchUp(loaded, userId);
    } catch {
      const cached = repo.readCachedSnapshot(userId);
      if (cached) {
        persistLocal(cached);
        await applyCatchUp(cached, userId);
      }
      setSyncState(isCloudMode ? 'offline' : 'local');
    } finally {
      setLoading(false);
    }
  }, [applyCatchUp, isCloudMode, persistLocal, setLang, setNumeralMode, userId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Re-run catch-up when local date rolls over (Bangladesh midnight) or tab regains focus
  useEffect(() => {
    const checkRollover = () => {
      const todayKey = toLocalDateKey(new Date());
      if (lastCatchUpDateRef.current && lastCatchUpDateRef.current !== todayKey) {
        applyCatchUp(snapshotRef.current, userId);
      }
    };
    const interval = window.setInterval(checkRollover, 60_000);
    window.addEventListener('focus', checkRollover);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', checkRollover);
    };
  }, [applyCatchUp, userId]);

  const refresh = useCallback(async () => {
    await loadAll();
  }, [loadAll]);

  const runCloudOp = useCallback(
    async (fn: () => Promise<void>) => {
      if (!isCloudMode || !userId) return;
      setSyncState('syncing');
      try {
        await fn();
        setSyncState('synced');
      } catch {
        setSyncState('offline');
        showToast(t.errors.networkSync, 'err');
      }
    },
    [isCloudMode, showToast, t.errors.networkSync, userId]
  );

  const saveTransaction = useCallback(
    async (draft: TxDraft, pendingItem?: PendingItem | null) => {
      const now = new Date().toISOString();
      const isEdit = Boolean(draft.id);
      const tx: Transaction = {
        id: draft.id || uid(),
        type: draft.type,
        amount: draft.amount,
        categoryCode: draft.type === 'transfer' ? null : draft.categoryCode,
        tag: draft.type === 'expense' ? draft.tag ?? 'essential' : null,
        walletCode: draft.walletCode,
        toWalletCode: draft.type === 'transfer' ? draft.toWalletCode : null,
        source: draft.source?.trim() || null,
        note: draft.note?.trim() || null,
        isAuto: pendingItem ? true : Boolean(draft.isAuto),
        ruleId: pendingItem ? pendingItem.rule.id : draft.ruleId ?? null,
        dedupeKey: pendingItem ? pendingItem.dedupeKey : draft.dedupeKey ?? null,
        occurredAt: draft.occurredAt,
        createdAt: draft.createdAt || now,
        updatedAt: now,
      };

      const prev = snapshotRef.current;
      const exists = prev.transactions.some((x) => x.id === tx.id);
      const nextTxs = exists
        ? prev.transactions.map((x) => (x.id === tx.id ? tx : x))
        : [tx, ...prev.transactions];
      nextTxs.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));

      let nextRules = prev.rules;
      if (pendingItem) {
        const remainingForRule = pendingItems.filter(
          (p) => p.rule.id === pendingItem.rule.id && p.dedupeKey !== pendingItem.dedupeKey
        );
        const todayKey = toLocalDateKey(new Date());
        if (remainingForRule.length === 0) {
          nextRules = prev.rules.map((r) =>
            r.id === pendingItem.rule.id ? { ...r, lastProcessedDate: todayKey, updatedAt: now } : r
          );
        }
        setPendingItems((cur) => cur.filter((p) => p.dedupeKey !== pendingItem.dedupeKey));
      }

      persistLocal({ ...prev, transactions: nextTxs, rules: nextRules });
      showToast(isEdit ? t.quickAdd.updatedToast : t.quickAdd.savedToast, 'ok');

      await runCloudOp(async () => {
        await repo.syncUpsertTransaction(userId, tx);
        if (pendingItem) {
          const updatedRule = nextRules.find((r) => r.id === pendingItem.rule.id);
          if (updatedRule) await repo.syncUpsertRule(userId, updatedRule);
        }
      });
    },
    [pendingItems, persistLocal, runCloudOp, showToast, t.quickAdd.savedToast, t.quickAdd.updatedToast, userId]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const prev = snapshotRef.current;
      persistLocal({ ...prev, transactions: prev.transactions.filter((x) => x.id !== id) });
      showToast(t.quickAdd.deletedToast, 'ok');
      await runCloudOp(() => repo.syncDeleteTransaction(userId, id));
    },
    [persistLocal, runCloudOp, showToast, t.quickAdd.deletedToast, userId]
  );

  const approvePending = useCallback(
    async (item: PendingItem) => {
      const [y, m, d] = item.scheduledDate.split('-').map(Number);
      const occurredAt = new Date(y, m - 1, d, 9, 0, 0, 0).toISOString();
      await saveTransaction(
        {
          type: item.rule.type,
          amount: item.rule.amount,
          categoryCode: item.rule.type === 'expense' ? item.rule.categoryCode ?? 'bills' : null,
          tag: item.rule.type === 'expense' ? item.rule.tag ?? 'essential' : null,
          walletCode: item.rule.walletCode,
          toWalletCode: null,
          source: item.rule.source || item.rule.title,
          note: item.rule.title,
          occurredAt,
        },
        item
      );
    },
    [saveTransaction]
  );

  const skipPending = useCallback(
    async (item: PendingItem) => {
      const now = new Date().toISOString();
      const prev = snapshotRef.current;
      const remainingForRule = pendingItems.filter(
        (p) => p.rule.id === item.rule.id && p.dedupeKey !== item.dedupeKey
      );
      const todayKey = toLocalDateKey(new Date());

      const nextRules = prev.rules.map((r) => {
        if (r.id !== item.rule.id) return r;
        const skipped = r.skippedPeriods.includes(item.periodKey)
          ? r.skippedPeriods
          : [...r.skippedPeriods, item.periodKey];
        return {
          ...r,
          skippedPeriods: skipped,
          lastProcessedDate: remainingForRule.length === 0 ? todayKey : r.lastProcessedDate,
          updatedAt: now,
        };
      });

      setPendingItems((cur) => cur.filter((p) => p.dedupeKey !== item.dedupeKey));
      persistLocal({ ...prev, rules: nextRules });

      await runCloudOp(async () => {
        const updated = nextRules.find((r) => r.id === item.rule.id);
        if (updated) await repo.syncUpsertRule(userId, updated);
      });
    },
    [pendingItems, persistLocal, runCloudOp, userId]
  );

  const updateWalletOpeningBalance = useCallback(
    async (code: WalletCode, openingBalance: number) => {
      const now = new Date().toISOString();
      const prev = snapshotRef.current;
      const nextWallets = prev.wallets.map((w) =>
        w.code === code ? { ...w, openingBalance, updatedAt: now } : w
      );
      persistLocal({ ...prev, wallets: nextWallets });
      const target = nextWallets.find((w) => w.code === code);
      if (target) await runCloudOp(() => repo.syncUpdateWallet(userId, target));
    },
    [persistLocal, runCloudOp, userId]
  );

  const saveRule = useCallback(
    async (
      ruleInput: Omit<RecurringRule, 'id' | 'createdAt' | 'updatedAt' | 'lastProcessedDate' | 'skippedPeriods'> & {
        id?: string;
      },
      runNow = true
    ) => {
      const now = new Date().toISOString();
      const todayKey = toLocalDateKey(new Date());
      const prev = snapshotRef.current;
      const existing = ruleInput.id ? prev.rules.find((r) => r.id === ruleInput.id) : undefined;

      const rule: RecurringRule = {
        id: existing?.id || uid(),
        title: ruleInput.title.trim(),
        type: ruleInput.type,
        amount: ruleInput.amount,
        categoryCode: ruleInput.type === 'expense' ? ruleInput.categoryCode ?? 'bills' : null,
        tag: ruleInput.type === 'expense' ? ruleInput.tag ?? 'essential' : null,
        walletCode: ruleInput.walletCode,
        source: ruleInput.source?.trim() || null,
        frequency: ruleInput.frequency,
        dayOfPeriod: ruleInput.dayOfPeriod,
        mode: ruleInput.mode,
        isActive: ruleInput.isActive,
        lastProcessedDate: existing ? existing.lastProcessedDate : runNow ? null : todayKey,
        skippedPeriods: existing ? existing.skippedPeriods : [],
        createdAt: existing ? existing.createdAt : now,
        updatedAt: now,
      };

      const nextRules = existing
        ? prev.rules.map((r) => (r.id === rule.id ? rule : r))
        : [...prev.rules, rule];

      const nextSnap = { ...prev, rules: nextRules };
      persistLocal(nextSnap);
      await runCloudOp(() => repo.syncUpsertRule(userId, rule));
      await applyCatchUp(nextSnap, userId);
    },
    [applyCatchUp, persistLocal, runCloudOp, userId]
  );

  const toggleRule = useCallback(
    async (ruleId: string) => {
      const now = new Date().toISOString();
      const prev = snapshotRef.current;
      const nextRules = prev.rules.map((r) =>
        r.id === ruleId ? { ...r, isActive: !r.isActive, updatedAt: now } : r
      );
      const nextSnap = { ...prev, rules: nextRules };
      persistLocal(nextSnap);
      const target = nextRules.find((r) => r.id === ruleId);
      if (target) await runCloudOp(() => repo.syncUpsertRule(userId, target));
      await applyCatchUp(nextSnap, userId);
    },
    [applyCatchUp, persistLocal, runCloudOp, userId]
  );

  const deleteRule = useCallback(
    async (ruleId: string) => {
      const prev = snapshotRef.current;
      setPendingItems((cur) => cur.filter((p) => p.rule.id !== ruleId));
      persistLocal({ ...prev, rules: prev.rules.filter((r) => r.id !== ruleId) });
      await runCloudOp(() => repo.syncDeleteRule(userId, ruleId));
    },
    [persistLocal, runCloudOp, userId]
  );

  const saveBudgets = useCallback(
    async (overallMonthlyBudget: number, categoryLimits: Record<CategoryCode, number>) => {
      const now = new Date().toISOString();
      const prev = snapshotRef.current;
      const existingByCode = new Map(prev.budgets.map((b) => [b.categoryCode, b]));
      const nextBudgets: Budget[] = CATEGORY_CODES.map((code) => ({
        id: existingByCode.get(code)?.id || uid(),
        categoryCode: code,
        monthlyLimit: Math.max(0, Number(categoryLimits[code]) || 0),
        updatedAt: now,
      }));
      const nextSettings: Settings = {
        ...prev.settings,
        overallMonthlyBudget: Math.max(0, overallMonthlyBudget),
        updatedAt: now,
      };
      persistLocal({ ...prev, budgets: nextBudgets, settings: nextSettings });
      await runCloudOp(() => repo.syncUpsertBudgets(userId, nextBudgets, nextSettings.overallMonthlyBudget));
    },
    [persistLocal, runCloudOp, userId]
  );

  const updateSettings = useCallback(
    async (partial: Partial<Settings>) => {
      const now = new Date().toISOString();
      const prev = snapshotRef.current;
      const nextSettings: Settings = { ...prev.settings, ...partial, updatedAt: now };
      persistLocal({ ...prev, settings: nextSettings });
      await runCloudOp(() => repo.syncSettings(userId, nextSettings));
    },
    [persistLocal, runCloudOp, userId]
  );

  const markBackupDone = useCallback(async () => {
    await updateSettings({ lastBackupAt: new Date().toISOString() });
  }, [updateSettings]);

  const importBackup = useCallback(
    async (imported: Snapshot) => {
      persistLocal(imported);
      if (imported.settings?.lang) setLang(imported.settings.lang);
      if (imported.settings?.numeralMode) setNumeralMode(imported.settings.numeralMode);
      await runCloudOp(() => repo.syncFullImport(userId, imported));
      await applyCatchUp(imported, userId);
    },
    [applyCatchUp, persistLocal, runCloudOp, setLang, setNumeralMode, userId]
  );

  const loadDemoData = useCallback(async () => {
    const seed = createSampleSeed(new Date());
    const now = new Date().toISOString();
    const prev = snapshotRef.current;
    const nextWallets = prev.wallets.map((w) => ({
      ...w,
      openingBalance: seed.walletBalances[w.code],
      updatedAt: now,
    }));
    const nextSnap: Snapshot = {
      transactions: seed.transactions,
      wallets: nextWallets,
      budgets: seed.budgets,
      rules: seed.rules,
      settings: {
        ...prev.settings,
        overallMonthlyBudget: seed.overallMonthlyBudget,
        updatedAt: now,
      },
    };
    persistLocal(nextSnap);
    await runCloudOp(() => repo.syncFullImport(userId, nextSnap));
    await applyCatchUp(nextSnap, userId);
  }, [applyCatchUp, persistLocal, runCloudOp, userId]);

  return (
    <DataContext.Provider
      value={{
        snapshot,
        loading,
        syncState,
        pendingItems,
        toast,
        showToast,
        refresh,
        saveTransaction,
        deleteTransaction,
        approvePending,
        skipPending,
        updateWalletOpeningBalance,
        saveRule,
        toggleRule,
        deleteRule,
        saveBudgets,
        updateSettings,
        markBackupDone,
        importBackup,
        loadDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
