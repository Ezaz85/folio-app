import { CATEGORY_CODES, WALLET_CODES } from '../types';
import type { Budget, CategoryCode, Transaction, Wallet, WalletCode } from '../types';
import { daysInMonth, getPreviousMonthKey, toLocalDateKey, toLocalMonthKey } from './format';

/**
 * Live wallet balance = opening + income - expense + incomingTransfers - outgoingTransfers
 * Transfers NEVER count as monthly income or expense.
 */
export function computeWalletBalances(
  wallets: Wallet[],
  transactions: Transaction[]
): Record<WalletCode, number> {
  const balances: Record<WalletCode, number> = {
    cash: 0,
    bkash: 0,
    nagad: 0,
    bank: 0,
  };

  for (const w of wallets) {
    balances[w.code] = Number(w.openingBalance) || 0;
  }

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      balances[tx.walletCode] += amt;
    } else if (tx.type === 'expense') {
      balances[tx.walletCode] -= amt;
    } else if (tx.type === 'transfer') {
      balances[tx.walletCode] -= amt;
      if (tx.toWalletCode) {
        balances[tx.toWalletCode] += amt;
      }
    }
  }

  return balances;
}

export function computeTotalBalance(balances: Record<WalletCode, number>): number {
  return WALLET_CODES.reduce((acc, code) => acc + (balances[code] || 0), 0);
}

export interface MonthMetrics {
  monthKey: string;
  transactions: Transaction[];
  income: number;
  expense: number;
  netSaved: number;
  spentToday: number;
  dailyBudgetAllowance: number; // Safe-to-spend remaining today (including today)
  dailyBudgetTotal: number;     // Allowance at start of today = remaining + spentToday
  dailyAvg: number;
  highestDay: { dateKey: string; amount: number } | null;
  categoryTotals: Record<CategoryCode, number>;
  essentialTotal: number;
  optionalTotal: number;
  incomeBySource: { source: string; amount: number }[];
  prevMonthExpense: number;
  deltaPercent: number | null; // % vs prev month expense
}

export function computeMonthMetrics(
  allTransactions: Transaction[],
  monthKey: string,
  overallMonthlyBudget: number,
  now = new Date()
): MonthMetrics {
  const todayKey = toLocalDateKey(now);
  const currentMonthKey = toLocalMonthKey(now);

  const monthTxs = allTransactions.filter((tx) => toLocalMonthKey(tx.occurredAt) === monthKey);

  let income = 0;
  let expense = 0;
  let spentToday = 0;
  let essentialTotal = 0;
  let optionalTotal = 0;

  const categoryTotals: Record<CategoryCode, number> = {
    food: 0,
    transport: 0,
    bills: 0,
    shopping: 0,
    health: 0,
    adda: 0,
    savings: 0,
    others: 0,
  };

  const dayExpenseMap = new Map<string, number>();
  const sourceMap = new Map<string, number>();

  for (const tx of monthTxs) {
    const amt = Number(tx.amount) || 0;
    const dKey = toLocalDateKey(tx.occurredAt);

    if (tx.type === 'income') {
      income += amt;
      const src = (tx.source || tx.note || '').trim() || 'Other';
      sourceMap.set(src, (sourceMap.get(src) || 0) + amt);
    } else if (tx.type === 'expense') {
      expense += amt;
      if (dKey === todayKey) spentToday += amt;

      const cat: CategoryCode = tx.categoryCode ?? 'others';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;

      if (tx.tag === 'optional') optionalTotal += amt;
      else essentialTotal += amt;

      dayExpenseMap.set(dKey, (dayExpenseMap.get(dKey) || 0) + amt);
    }
  }

  // Remaining days in month including today
  const [y, m] = monthKey.split('-').map(Number);
  const totalDays = daysInMonth(y, m - 1);
  let remainingDaysIncludingToday = totalDays;
  let elapsedDays = totalDays;

  if (monthKey === currentMonthKey) {
    const dayOfMonth = now.getDate();
    remainingDaysIncludingToday = Math.max(1, totalDays - dayOfMonth + 1);
    elapsedDays = Math.max(1, dayOfMonth);
  } else if (monthKey > currentMonthKey) {
    remainingDaysIncludingToday = totalDays;
    elapsedDays = 1;
  } else {
    remainingDaysIncludingToday = 1;
    elapsedDays = totalDays;
  }

  // Daily Safe-to-Spend per spec:
  // Math.max(0, overallMonthlyBudget - monthlyExpense) / remainingDaysInMonthIncludingToday
  const remainingMonthlyBudget = Math.max(0, overallMonthlyBudget - expense);
  const dailyBudgetAllowance =
    overallMonthlyBudget > 0 ? remainingMonthlyBudget / remainingDaysIncludingToday : 0;

  // Allowance before today's spending for progress indicator
  const expenseBeforeToday = Math.max(0, expense - spentToday);
  const dailyBudgetTotal =
    overallMonthlyBudget > 0
      ? Math.max(0, overallMonthlyBudget - expenseBeforeToday) / remainingDaysIncludingToday
      : 0;

  const dailyAvg = expense / elapsedDays;

  let highestDay: { dateKey: string; amount: number } | null = null;
  for (const [dateKey, amount] of dayExpenseMap.entries()) {
    if (!highestDay || amount > highestDay.amount) {
      highestDay = { dateKey, amount };
    }
  }

  const incomeBySource = Array.from(sourceMap.entries())
    .map(([source, amount]) => ({ source, amount }))
    .sort((a, b) => b.amount - a.amount);

  const prevMonthKey = getPreviousMonthKey(monthKey);
  const prevMonthExpense = allTransactions
    .filter((tx) => tx.type === 'expense' && toLocalMonthKey(tx.occurredAt) === prevMonthKey)
    .reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);

  const deltaPercent =
    prevMonthExpense > 0 ? Math.round(((expense - prevMonthExpense) / prevMonthExpense) * 100) : null;

  return {
    monthKey,
    transactions: monthTxs,
    income,
    expense,
    netSaved: income - expense,
    spentToday,
    dailyBudgetAllowance,
    dailyBudgetTotal,
    dailyAvg,
    highestDay,
    categoryTotals,
    essentialTotal,
    optionalTotal,
    incomeBySource,
    prevMonthExpense,
    deltaPercent,
  };
}

export function getBudgetMap(budgets: Budget[]): Record<CategoryCode, number> {
  const map: Record<CategoryCode, number> = {
    food: 0,
    transport: 0,
    bills: 0,
    shopping: 0,
    health: 0,
    adda: 0,
    savings: 0,
    others: 0,
  };
  for (const b of budgets) {
    if (CATEGORY_CODES.includes(b.categoryCode)) {
      map[b.categoryCode] = Number(b.monthlyLimit) || 0;
    }
  }
  return map;
}

/**
 * Available months for the month selector (always includes current month + months with data + 2 prior months).
 */
export function getSelectableMonths(transactions: Transaction[], now = new Date()): string[] {
  const set = new Set<string>();
  const current = toLocalMonthKey(now);
  set.add(current);

  const prev1 = getPreviousMonthKey(current);
  const prev2 = getPreviousMonthKey(prev1);
  set.add(prev1);
  set.add(prev2);

  for (const tx of transactions) {
    set.add(toLocalMonthKey(tx.occurredAt));
  }

  return Array.from(set).sort((a, b) => b.localeCompare(a));
}
