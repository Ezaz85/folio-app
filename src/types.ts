// Canonical, language-independent data keys. Labels live in i18n only.

export type Lang = 'bn' | 'en';
export type NumeralMode = 'en' | 'bn';

export const CATEGORY_CODES = ['food', 'transport', 'bills', 'shopping', 'health', 'adda', 'savings', 'others'] as const;
export type CategoryCode = (typeof CATEGORY_CODES)[number];

export const WALLET_CODES = ['cash', 'bkash', 'nagad', 'bank'] as const;
export type WalletCode = (typeof WALLET_CODES)[number];

export const TX_TYPES = ['expense', 'income', 'transfer'] as const;
export type TxType = (typeof TX_TYPES)[number];

export const TAGS = ['essential', 'optional'] as const;
export type Tag = (typeof TAGS)[number];

export type Frequency = 'weekly' | 'monthly';
export type RuleMode = 'auto' | 'confirm';

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  categoryCode: CategoryCode | null;
  tag: Tag | null;
  walletCode: WalletCode;
  toWalletCode: WalletCode | null;
  source: string | null;
  note: string | null;
  isAuto: boolean;
  ruleId: string | null;
  dedupeKey: string | null;
  occurredAt: string; // ISO timestamp
  createdAt: string;
  updatedAt: string;
}

export interface Wallet {
  id: string;
  code: WalletCode;
  openingBalance: number;
  updatedAt: string;
}

export interface Budget {
  id: string;
  categoryCode: CategoryCode;
  monthlyLimit: number;
  updatedAt: string;
}

export interface RecurringRule {
  id: string;
  title: string;
  type: 'expense' | 'income';
  amount: number;
  categoryCode: CategoryCode | null;
  tag: Tag | null;
  walletCode: WalletCode;
  source: string | null;
  frequency: Frequency;
  /** weekly: 0 (Sun) – 6 (Sat); monthly: 1 – 31 (clamped to month length) */
  dayOfPeriod: number;
  mode: RuleMode;
  isActive: boolean;
  /** Local date key YYYY-MM-DD of the last day fully processed, or null. */
  lastProcessedDate: string | null;
  skippedPeriods: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  lang: Lang;
  numeralMode: NumeralMode;
  overallMonthlyBudget: number;
  lastBackupAt: string | null;
  nightlyReminderEnabled: boolean;
  nightlyReminderTime: string; // HH:mm
  updatedAt: string;
}

export interface Snapshot {
  transactions: Transaction[];
  wallets: Wallet[];
  budgets: Budget[];
  rules: RecurringRule[];
  settings: Settings;
}

/** A due occurrence of a "confirm" rule waiting for the user. */
export interface PendingItem {
  rule: RecurringRule;
  periodKey: string;
  dedupeKey: string;
  scheduledDate: string; // YYYY-MM-DD
}

/** Draft used by the Quick Add sheet (new or edit). */
export interface TxDraft {
  id?: string;
  type: TxType;
  amount: number;
  categoryCode: CategoryCode | null;
  tag: Tag | null;
  walletCode: WalletCode;
  toWalletCode: WalletCode | null;
  source: string | null;
  note: string | null;
  occurredAt: string;
  isAuto?: boolean;
  ruleId?: string | null;
  dedupeKey?: string | null;
  createdAt?: string;
}

export type TabKey = 'home' | 'history' | 'insights' | 'wallets';
