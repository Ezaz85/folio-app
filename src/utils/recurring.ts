import type { PendingItem, RecurringRule, Transaction } from '../types';
import { addDaysLocal, daysInMonth, parseLocalDateKey, toLocalDateKey } from './format';

/**
 * Computes the deterministic period key and whether a rule matches `dateKey`.
 * - Weekly: matches `d.getDay() === rule.dayOfPeriod`, periodKey = `YYYY-MM-DD`.
 * - Monthly: clamps `rule.dayOfPeriod` (1-31) to the last day of that month,
 *   periodKey = `YYYY-MM`.
 */
export function matchRuleOnDate(rule: RecurringRule, dateKey: string): string | null {
  const d = parseLocalDateKey(dateKey);
  if (rule.frequency === 'weekly') {
    const targetDay = ((rule.dayOfPeriod % 7) + 7) % 7;
    if (d.getDay() === targetDay) {
      return dateKey;
    }
    return null;
  }

  // monthly
  const y = d.getFullYear();
  const m0 = d.getMonth();
  const maxDay = daysInMonth(y, m0);
  const targetDate = Math.min(Math.max(1, rule.dayOfPeriod), maxDay);
  if (d.getDate() === targetDate) {
    return `${y}-${String(m0 + 1).padStart(2, '0')}`;
  }
  return null;
}

export interface CatchUpResult {
  newAutoTransactions: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[];
  pendingConfirmations: PendingItem[];
  ruleUpdates: { ruleId: string; lastProcessedDate: string }[];
}

/**
 * Scans all active rules from the day after `lastProcessedDate` (or from `todayKey`
 * when `lastProcessedDate` is null) up through `todayKey` using local dates (UTC+6 safe).
 */
export function runRecurringCatchUp(
  rules: RecurringRule[],
  existingTransactions: Transaction[],
  todayKey = toLocalDateKey(new Date())
): CatchUpResult {
  const existingDedupe = new Set<string>();
  for (const tx of existingTransactions) {
    if (tx.dedupeKey) existingDedupe.add(tx.dedupeKey);
  }

  const newAutoTransactions: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[] = [];
  const pendingConfirmations: PendingItem[] = [];
  const ruleUpdates: { ruleId: string; lastProcessedDate: string }[] = [];

  for (const rule of rules) {
    if (!rule.isActive) continue;

    // Start from the day after lastProcessedDate, or todayKey if newly created/null.
    // Safety cap of 366 days so a stale rule never spins forever.
    const startKey = rule.lastProcessedDate ? addDaysLocal(rule.lastProcessedDate, 1) : todayKey;
    if (startKey > todayKey) continue;

    let cursor = startKey;
    let steps = 0;
    let hasPendingForRule = false;
    const skippedSet = new Set(rule.skippedPeriods || []);

    while (cursor <= todayKey && steps < 366) {
      const periodKey = matchRuleOnDate(rule, cursor);
      if (periodKey) {
        const dedupeKey = `${rule.id}:${periodKey}`;
        const alreadyDone = existingDedupe.has(dedupeKey) || skippedSet.has(periodKey);

        if (!alreadyDone) {
          if (rule.mode === 'auto') {
            existingDedupe.add(dedupeKey);
            const [y, m, d] = cursor.split('-').map(Number);
            // Set occurredAt to 09:00 local time on the scheduled date
            const occurred = new Date(y, m - 1, d, 9, 0, 0, 0).toISOString();

            newAutoTransactions.push({
              type: rule.type,
              amount: rule.amount,
              categoryCode: rule.type === 'expense' ? rule.categoryCode ?? 'bills' : null,
              tag: rule.type === 'expense' ? rule.tag ?? 'essential' : null,
              walletCode: rule.walletCode,
              toWalletCode: null,
              source: rule.source || rule.title,
              note: rule.title,
              isAuto: true,
              ruleId: rule.id,
              dedupeKey,
              occurredAt: occurred,
            });
          } else {
            hasPendingForRule = true;
            pendingConfirmations.push({
              rule,
              periodKey,
              dedupeKey,
              scheduledDate: cursor,
            });
          }
        }
      }

      cursor = addDaysLocal(cursor, 1);
      steps += 1;
    }

    // Only advance lastProcessedDate for silent auto rules (or when confirm rule had no pending items left)
    if (!hasPendingForRule && rule.lastProcessedDate !== todayKey) {
      ruleUpdates.push({ ruleId: rule.id, lastProcessedDate: todayKey });
    }
  }

  return { newAutoTransactions, pendingConfirmations, ruleUpdates };
}
