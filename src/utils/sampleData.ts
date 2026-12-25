import type { RecurringRule, Snapshot } from '../types';
import { toLocalDateKey } from './format';

function uid(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultSnapshot(lang: 'bn' | 'en' = 'bn', numeralMode: 'en' | 'bn' = 'en'): Snapshot {
  const now = new Date().toISOString();
  return {
    transactions: [],
    wallets: [
      { id: uid(), code: 'cash', openingBalance: 0, updatedAt: now },
      { id: uid(), code: 'bkash', openingBalance: 0, updatedAt: now },
      { id: uid(), code: 'nagad', openingBalance: 0, updatedAt: now },
      { id: uid(), code: 'bank', openingBalance: 0, updatedAt: now },
    ],
    budgets: [],
    rules: [],
    settings: {
      lang,
      numeralMode,
      overallMonthlyBudget: 15000,
      lastBackupAt: null,
      nightlyReminderEnabled: true,
      nightlyReminderTime: '21:00',
      updatedAt: now,
    },
  };
}

export function createSampleSeed(now = new Date()): {
  transactions: Snapshot['transactions'];
  rules: RecurringRule[];
  budgets: Snapshot['budgets'];
  overallMonthlyBudget: number;
  walletBalances: Record<'cash' | 'bkash' | 'nagad' | 'bank', number>;
} {
  const ts = now.toISOString();
  const today = (h: number, m: number) => {
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  const daysAgo = (days: number, h: number, m: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };

  const ruleChachaId = uid();
  const ruleAbbuId = uid();
  const ruleWifiId = uid();
  const todayKey = toLocalDateKey(now);
  const ym = todayKey.slice(0, 7);

  return {
    walletBalances: {
      cash: 2500,
      bkash: 1800,
      nagad: 1500,
      bank: 25000,
    },
    overallMonthlyBudget: 15000,
    budgets: [
      { id: uid(), categoryCode: 'food', monthlyLimit: 4500, updatedAt: ts },
      { id: uid(), categoryCode: 'transport', monthlyLimit: 2000, updatedAt: ts },
      { id: uid(), categoryCode: 'bills', monthlyLimit: 2500, updatedAt: ts },
      { id: uid(), categoryCode: 'shopping', monthlyLimit: 2000, updatedAt: ts },
      { id: uid(), categoryCode: 'adda', monthlyLimit: 1500, updatedAt: ts },
    ],
    rules: [
      {
        id: ruleChachaId,
        title: 'চাচার মাসিক টাকা',
        type: 'income',
        amount: 10000,
        categoryCode: null,
        tag: null,
        walletCode: 'bkash',
        source: 'চাচা',
        frequency: 'monthly',
        dayOfPeriod: 5,
        mode: 'auto',
        isActive: true,
        lastProcessedDate: todayKey,
        skippedPeriods: [],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: ruleAbbuId,
        title: 'আব্বুর সাপ্তাহিক ভাড়া',
        type: 'income',
        amount: 1000,
        categoryCode: null,
        tag: null,
        walletCode: 'cash',
        source: 'আব্বু',
        frequency: 'weekly',
        dayOfPeriod: 6, // Saturday
        mode: 'confirm',
        isActive: true,
        lastProcessedDate: todayKey,
        skippedPeriods: [],
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: ruleWifiId,
        title: 'ওয়াইফাই বিল',
        type: 'expense',
        amount: 1000,
        categoryCode: 'bills',
        tag: 'essential',
        walletCode: 'bkash',
        source: 'ISP',
        frequency: 'monthly',
        dayOfPeriod: 10,
        mode: 'auto',
        isActive: true,
        lastProcessedDate: todayKey,
        skippedPeriods: [],
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    transactions: [
      {
        id: uid(),
        type: 'expense',
        amount: 140,
        categoryCode: 'food',
        tag: 'essential',
        walletCode: 'cash',
        toWalletCode: null,
        source: null,
        note: 'চা-নাস্তা',
        isAuto: false,
        ruleId: null,
        dedupeKey: null,
        occurredAt: today(10, 15),
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: uid(),
        type: 'expense',
        amount: 80,
        categoryCode: 'transport',
        tag: 'essential',
        walletCode: 'cash',
        toWalletCode: null,
        source: null,
        note: 'রিকশা ভাড়া',
        isAuto: false,
        ruleId: null,
        dedupeKey: null,
        occurredAt: today(13, 30),
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: uid(),
        type: 'income',
        amount: 1000,
        categoryCode: null,
        tag: null,
        walletCode: 'cash',
        toWalletCode: null,
        source: 'আব্বু',
        note: 'আব্বুর সাপ্তাহিক ভাড়া',
        isAuto: true,
        ruleId: ruleAbbuId,
        dedupeKey: null,
        occurredAt: daysAgo(1, 9, 0),
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: uid(),
        type: 'expense',
        amount: 320,
        categoryCode: 'adda',
        tag: 'optional',
        walletCode: 'bkash',
        toWalletCode: null,
        source: null,
        note: 'বন্ধুদের সাথে কফি',
        isAuto: false,
        ruleId: null,
        dedupeKey: null,
        occurredAt: daysAgo(1, 18, 45),
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: uid(),
        type: 'expense',
        amount: 1000,
        categoryCode: 'bills',
        tag: 'essential',
        walletCode: 'bkash',
        toWalletCode: null,
        source: null,
        note: 'ওয়াইফাই বিল',
        isAuto: true,
        ruleId: ruleWifiId,
        dedupeKey: `${ruleWifiId}:${ym}`,
        occurredAt: daysAgo(2, 11, 0),
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: uid(),
        type: 'income',
        amount: 10000,
        categoryCode: null,
        tag: null,
        walletCode: 'bkash',
        toWalletCode: null,
        source: 'চাচা',
        note: 'চাচার মাসিক টাকা',
        isAuto: true,
        ruleId: ruleChachaId,
        dedupeKey: `${ruleChachaId}:${ym}`,
        occurredAt: daysAgo(3, 9, 30),
        createdAt: ts,
        updatedAt: ts,
      },
    ],
  };
}
