import React from 'react';
import { ArrowLeftRight, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { CATEGORY_META, WALLET_META } from '../constants';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import { WALLET_CODES, type PendingItem, type Transaction, type TxDraft } from '../types';
import type { MonthMetrics } from '../utils/calculations';
import { formatCurrency, formatDateHeader, formatDigits, formatTime, toLocalDateKey } from '../utils/format';

interface HomeScreenProps {
  metrics: MonthMetrics;
  walletBalances: Record<'cash' | 'bkash' | 'nagad' | 'bank', number>;
  onOpenQuickAdd: (prefill?: Partial<TxDraft>, pending?: PendingItem | null) => void;
  onEditTransaction: (tx: Transaction) => void;
  onNavigateHistory: () => void;
  onNavigateWallets: () => void;
  onOpenBudgetModal: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  metrics,
  walletBalances,
  onOpenQuickAdd,
  onEditTransaction,
  onNavigateHistory,
  onNavigateWallets,
  onOpenBudgetModal,
}) => {
  const { lang, numeralMode, t } = useLanguage();
  const { snapshot, pendingItems, approvePending, skipPending, loadDemoData } = useData();

  const overallBudget = snapshot.settings.overallMonthlyBudget;
  const hasBudget = overallBudget > 0;
  const todayRatio =
    hasBudget && metrics.dailyBudgetTotal > 0
      ? Math.min(100, Math.round((metrics.spentToday / metrics.dailyBudgetTotal) * 100))
      : metrics.spentToday > 0
        ? 100
        : 0;

  const recentTxs = metrics.transactions.slice(0, 5);
  const todayKey = toLocalDateKey(new Date());
  const firstPending = pendingItems[0];

  const handleEditPending = (item: PendingItem) => {
    const [y, m, d] = item.scheduledDate.split('-').map(Number);
    const occurredAt = new Date(y, m - 1, d, 9, 0, 0, 0).toISOString();
    onOpenQuickAdd(
      {
        type: item.rule.type,
        amount: item.rule.amount,
        categoryCode: item.rule.categoryCode,
        tag: item.rule.tag,
        walletCode: item.rule.walletCode,
        source: item.rule.source || item.rule.title,
        note: item.rule.title,
        occurredAt,
      },
      item
    );
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Pending Auto-Add Confirmation Banner */}
      {firstPending && (
        <section
          aria-label={t.home.pendingTitle}
          className="glass glass-alert px-4 py-3 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-orange/20 border border-orange/40 text-orange inline-flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] text-amber-glow font-medium">
                {t.home.pendingTitle}
                {pendingItems.length > 1 ? ` (${formatDigits(pendingItems.length, numeralMode)})` : ''}
              </span>
              <span className={`text-body-sm text-ink truncate ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                {firstPending.rule.title}{' '}
                <span className="num font-semibold text-ink-strong">
                  {formatCurrency(
                    firstPending.rule.type === 'income' ? firstPending.rule.amount : -firstPending.rule.amount,
                    numeralMode,
                    { sign: 'always' }
                  )}
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => approvePending(firstPending)}
              className="rounded-full bg-orange text-obsidian font-semibold px-3 py-1 text-label-sm shadow-glow-orange-sm active:scale-95 transition-transform"
            >
              {t.common.add}
            </button>
            <button
              type="button"
              onClick={() => handleEditPending(firstPending)}
              className="btn-ghost px-2.5 py-1 text-label-sm"
            >
              {t.common.edit}
            </button>
            <button
              type="button"
              onClick={() => skipPending(firstPending)}
              className="text-label-sm text-ink-muted hover:text-ink px-1.5 py-1"
            >
              {t.common.skip}
            </button>
          </div>
        </section>
      )}

      {/* Hero Glass Card: Spent Today + Daily Safe-to-Spend */}
      <section aria-label={t.home.spentToday} className="glass glass-hero p-card-pad flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex flex-col gap-1">
            <span className="text-label-lg text-ink-muted">{t.home.spentToday}</span>
            <p className={`num text-display-lg-mobile text-ink-strong font-bold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
              {formatCurrency(metrics.spentToday, numeralMode)}
            </p>
          </div>

          {hasBudget ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange/15 border border-orange/40 px-3 py-1.5 text-amber-glow shrink-0">
              <span className={`text-label-sm ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                {t.home.safeToSpend}:{' '}
                <strong className="num font-semibold">
                  {formatCurrency(metrics.dailyBudgetAllowance, numeralMode)}
                </strong>
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenBudgetModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-orange/15 border border-orange/40 px-3 py-1.5 text-amber-glow text-label-sm hover:bg-orange/25 transition-colors"
            >
              {t.home.setBudgetCta}
            </button>
          )}
        </div>

        {/* Glowing Orange Progress Bar */}
        {hasBudget ? (
          <div className="flex flex-col gap-1.5">
            <div
              className="progress-track h-2.5 p-0.5 border border-white/10"
              role="progressbar"
              aria-valuenow={todayRatio}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange to-amber-glow shadow-[0_0_14px_rgba(255,107,0,0.65)] transition-all duration-300"
                style={{ width: `${Math.min(100, todayRatio)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className={`text-ink-muted ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                {t.home.dailyBudget}{' '}
                <span className="num">{formatCurrency(metrics.dailyBudgetTotal, numeralMode)}</span>
              </span>
              <span className={`num text-label-sm text-amber-glow ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                {formatDigits(todayRatio, numeralMode)}% {t.home.usedPct}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-body-sm text-ink-muted">{t.home.noBudgetHint}</p>
        )}
      </section>

      {/* Two Side-by-Side Glass Stat Cards */}
      <section className="grid grid-cols-2 gap-gutter-sm items-stretch">
        <div className="glass p-gutter-md flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-sm text-ink-muted">{t.home.monthIncome}</span>
            <span className="w-2 h-2 rounded-full bg-income shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
          </div>
          <p className={`num text-headline-md text-income font-bold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
            {metrics.income > 0
              ? formatCurrency(metrics.income, numeralMode, { sign: 'always' })
              : formatCurrency(0, numeralMode)}
          </p>
        </div>

        <div className="glass p-gutter-md flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-sm text-ink-muted">{t.home.monthSpent}</span>
            <span className="w-2 h-2 rounded-full bg-orange shadow-[0_0_8px_rgba(255,107,0,0.8)]" />
          </div>
          <p className={`num text-headline-md text-amber-glow font-bold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
            {formatCurrency(metrics.expense, numeralMode)}
          </p>
        </div>
      </section>

      {/* Horizontal Scrollable Wallet Balance Pills */}
      <section aria-label={t.home.walletsTitle} className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-label-lg text-ink-muted">{t.home.walletsTitle}</h2>
          <button
            type="button"
            onClick={onNavigateWallets}
            className="text-label-sm text-amber-glow hover:opacity-80"
          >
            {t.home.manage}
          </button>
        </div>

        <div className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar -mx-page-margin px-page-margin py-1">
          {WALLET_CODES.map((code) => {
            const meta = WALLET_META[code];
            const bal = walletBalances[code] || 0;
            return (
              <button
                key={code}
                type="button"
                onClick={onNavigateWallets}
                className="pill-solid inline-flex items-center gap-2.5 px-3.5 py-2 text-ink shadow-md hover:bg-white/10 shrink-0 transition-colors duration-state-change"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: meta.color,
                    boxShadow: `0 0 8px rgba(${meta.rgb}, 0.8)`,
                  }}
                />
                <span className="flex flex-col items-start text-left">
                  <span className="text-label-sm text-ink-muted">{t.wallets[code]}</span>
                  <span className={`num text-label-lg text-ink font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                    {formatCurrency(bal, numeralMode, { sign: bal < 0 ? 'auto' : 'none' })}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Activity Card */}
      <section aria-label={t.home.recentTitle} className="glass p-card-pad flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-title-md text-ink font-semibold">{t.home.recentTitle}</h2>
          {metrics.transactions.length > 0 && (
            <button
              type="button"
              onClick={onNavigateHistory}
              className="text-label-sm text-amber-glow hover:opacity-80"
            >
              {t.home.seeAll}
            </button>
          )}
        </div>

        {recentTxs.length === 0 ? (
          <div className="py-5 flex flex-col items-center text-center gap-3">
            <div className="w-11 h-11 rounded-2xl well flex items-center justify-center text-amber-glow">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-title-md text-ink">{t.home.emptyTitle}</p>
              <p className="text-body-sm text-ink-muted max-w-[260px]">{t.home.emptyDesc}</p>
            </div>
            {snapshot.transactions.length === 0 && (
              <button
                type="button"
                onClick={() => loadDemoData()}
                className="btn-ghost text-label-sm mt-1"
              >
                {t.home.emptyDemoBtn}
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-white/10">
            {recentTxs.map((tx) => {
              const catCode = tx.categoryCode ?? 'others';
              const CatIcon =
                tx.type === 'transfer'
                  ? ArrowLeftRight
                  : tx.type === 'income'
                    ? TrendingUp
                    : CATEGORY_META[catCode].icon;
              const iconColor =
                tx.type === 'income'
                  ? 'bg-income/15 border-income/30 text-income'
                  : tx.type === 'transfer'
                    ? 'bg-wallet-bank/15 border-wallet-bank/30 text-wallet-bank'
                    : 'well text-amber-glow';

              const primaryTitle =
                tx.type === 'transfer'
                  ? `${t.wallets[tx.walletCode]} ${t.common.to} ${t.wallets[tx.toWalletCode ?? tx.walletCode]}`
                  : tx.note || tx.source || (tx.categoryCode ? t.categories[tx.categoryCode] : t.txTypes[tx.type]);

              const txDateKey = toLocalDateKey(tx.occurredAt);
              const timeLabel =
                txDateKey === todayKey
                  ? formatTime(tx.occurredAt, numeralMode)
                  : formatDateHeader(txDateKey, lang, numeralMode, todayKey);

              const signedAmount =
                tx.type === 'income'
                  ? formatCurrency(tx.amount, numeralMode, { sign: 'always' })
                  : tx.type === 'expense'
                    ? formatCurrency(-tx.amount, numeralMode, { sign: 'always' })
                    : formatCurrency(tx.amount, numeralMode);

              return (
                <li key={tx.id}>
                  <button
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:opacity-90 active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-md border inline-flex items-center justify-center shrink-0 ${iconColor}`}
                      >
                        <CatIcon className="w-4 h-4" />
                      </span>
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="text-title-md text-ink font-medium truncate">{primaryTitle}</span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {tx.isAuto && (
                            <span className="rounded-full bg-orange/15 border border-orange/35 px-2 py-0.5 text-[11px] leading-tight text-amber-glow">
                              {t.common.auto}
                            </span>
                          )}
                          {tx.type === 'expense' && tx.tag && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] leading-tight border ${
                                tx.tag === 'optional'
                                  ? 'bg-warn/15 border-warn/30 text-warn'
                                  : 'bg-white/10 border-white/15 text-ink'
                              }`}
                            >
                              {t.tags[tx.tag]}
                            </span>
                          )}
                          <span className="text-body-sm text-ink-muted">
                            {t.wallets[tx.walletCode]} · {timeLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`num text-title-md font-semibold shrink-0 ${
                        tx.type === 'income'
                          ? 'text-income'
                          : tx.type === 'transfer'
                            ? 'text-wallet-bank'
                            : 'text-ink-strong'
                      } ${numeralMode === 'bn' ? 'bn-digits' : ''}`}
                    >
                      {signedAmount}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
