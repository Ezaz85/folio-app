import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Download, TrendingUp } from 'lucide-react';
import { budgetColor, CATEGORY_META } from '../constants';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import { CATEGORY_CODES, type CategoryCode } from '../types';
import { getBudgetMap, type MonthMetrics } from '../utils/calculations';
import { exportTransactionsCsv } from '../utils/export';
import { formatCurrency, formatDigits, formatShortDate } from '../utils/format';

interface InsightsScreenProps {
  metrics: MonthMetrics;
  onOpenBudgetModal: () => void;
}

const DONUT_PALETTE = ['#FF6B00', '#38BDF8', '#FACC15', '#22C55E', '#94A3B8', '#FF9500', '#A3E635', '#64748B'];

export const InsightsScreen: React.FC<InsightsScreenProps> = ({ metrics, onOpenBudgetModal }) => {
  const { lang, numeralMode, t } = useLanguage();
  const { snapshot, showToast } = useData();
  const [tab, setTab] = useState<'overview' | 'monthEnd'>('overview');

  const budgetMap = useMemo(() => getBudgetMap(snapshot.budgets), [snapshot.budgets]);

  // Categories sorted by spent desc (or budgeted)
  const categoryRows = useMemo(() => {
    return CATEGORY_CODES.map((code) => ({
      code,
      spent: metrics.categoryTotals[code] || 0,
      limit: budgetMap[code] || 0,
    }))
      .filter((r) => r.spent > 0 || r.limit > 0)
      .sort((a, b) => b.spent - a.spent);
  }, [budgetMap, metrics.categoryTotals]);

  const spentSlices = useMemo(() => {
    const active = categoryRows.filter((r) => r.spent > 0);
    const total = metrics.expense || 1;
    const radius = 68;
    const circumference = 2 * Math.PI * radius; // ~427.26
    const gap = active.length > 1 ? 6 : 0;

    let offset = 0;
    return active.map((row, idx) => {
      const fraction = row.spent / total;
      const segLen = Math.max(4, fraction * circumference - gap);
      const color = idx === 0 ? '#FF6B00' : DONUT_PALETTE[idx % DONUT_PALETTE.length];
      const slice = {
        code: row.code,
        spent: row.spent,
        pct: Math.round(fraction * 100),
        color,
        dashArray: `${segLen.toFixed(2)} ${circumference.toFixed(2)}`,
        dashOffset: (-offset).toFixed(2),
      };
      offset += fraction * circumference;
      return slice;
    });
  }, [categoryRows, metrics.expense]);

  const handleExportCsv = () => {
    exportTransactionsCsv(snapshot.transactions, lang, metrics.monthKey);
    showToast(t.insights.csvExported, 'ok');
  };

  const essentialPct =
    metrics.expense > 0 ? Math.round((metrics.essentialTotal / metrics.expense) * 100) : 0;
  const optionalPct = metrics.expense > 0 ? 100 - essentialPct : 0;

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Segmented Toggle: Overview vs Month-End Report */}
      <div
        role="tablist"
        aria-label={t.insights.title}
        className="glass-pill grid grid-cols-2 gap-1 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'overview'}
          onClick={() => setTab('overview')}
          className={`rounded-full py-2 px-3 text-label-lg transition-colors duration-state-change ${
            tab === 'overview' ? 'chip-active font-semibold' : 'text-ink-muted hover:text-ink'
          }`}
        >
          {t.insights.overviewTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'monthEnd'}
          onClick={() => setTab('monthEnd')}
          className={`rounded-full py-2 px-3 text-label-lg transition-colors duration-state-change ${
            tab === 'monthEnd' ? 'chip-active font-semibold' : 'text-ink-muted hover:text-ink'
          }`}
        >
          {t.insights.monthEndTab}
        </button>
      </div>

      {tab === 'overview' ? (
        <>
          {/* Category Donut Chart + Budget Progress Bars */}
          <section className="glass p-card-pad flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-title-md text-ink font-semibold">{t.insights.categoryBreakdown}</h2>
              <button
                type="button"
                onClick={onOpenBudgetModal}
                className="text-label-sm text-amber-glow hover:opacity-80"
              >
                {t.walletsScreen.editBudgets}
              </button>
            </div>

            {metrics.expense === 0 ? (
              <p className="py-8 text-center text-body-md text-ink-muted">{t.insights.noExpenses}</p>
            ) : (
              <div className="relative flex items-center justify-center py-1">
                <svg
                  viewBox="0 0 180 180"
                  className="w-44 h-44 -rotate-90"
                  role="img"
                  aria-label={t.insights.categoryBreakdown}
                >
                  <circle
                    cx="90"
                    cy="90"
                    r="68"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="18"
                  />
                  {spentSlices.map((s) => (
                    <circle
                      key={s.code}
                      cx="90"
                      cy="90"
                      r="68"
                      fill="none"
                      stroke={s.color}
                      strokeWidth="18"
                      strokeLinecap="round"
                      strokeDasharray={s.dashArray}
                      strokeDashoffset={s.dashOffset}
                    />
                  ))}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-8">
                  <span className="text-label-sm text-ink-muted">{t.insights.totalSpent}</span>
                  <span
                    className={`num text-headline-md text-ink-strong font-bold ${
                      numeralMode === 'bn' ? 'bn-digits' : ''
                    }`}
                  >
                    {formatCurrency(metrics.expense, numeralMode)}
                  </span>
                </div>
              </div>
            )}

            {/* Category Budget Progress Bars */}
            {categoryRows.length > 0 && (
              <ul className="divide-y divide-white/10 pt-2 border-t border-white/10">
                {categoryRows.map((row) => {
                  const hasLimit = row.limit > 0;
                  const ratio = hasLimit
                    ? row.spent / row.limit
                    : metrics.expense > 0
                      ? row.spent / metrics.expense
                      : 0;
                  const barColor = hasLimit ? budgetColor(ratio) : CATEGORY_META[row.code as CategoryCode].color;
                  const isOver = hasLimit && ratio > 0.95;
                  const sliceMatch = spentSlices.find((s) => s.code === row.code);
                  const dotColor = sliceMatch?.color || CATEGORY_META[row.code as CategoryCode].color;

                  return (
                    <li key={row.code} className="py-2.5 first:pt-1 last:pb-1 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span className="text-body-sm text-ink truncate">
                            {t.categories[row.code]}
                          </span>
                        </div>

                        <span
                          className={`num text-body-sm shrink-0 ${
                            isOver ? 'text-over font-semibold' : 'text-ink-muted'
                          } ${numeralMode === 'bn' ? 'bn-digits' : ''}`}
                        >
                          {formatCurrency(row.spent, numeralMode)}
                          {hasLimit ? ` / ${formatCurrency(row.limit, numeralMode)}` : ''}
                        </span>
                      </div>

                      <div className="progress-track h-1.5">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.round(ratio * 100))}%`,
                            backgroundColor: barColor,
                            boxShadow: `0 0 8px ${barColor}80`,
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      ) : (
        <>
          {/* Closing Hero Summary Card */}
          <section className="glass glass-hero p-card-pad flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-label-lg text-ink-muted">{t.insights.closingSummary}</span>
                <p
                  className={`num text-headline-lg font-bold ${
                    metrics.netSaved >= 0 ? 'text-income' : 'text-over'
                  } ${numeralMode === 'bn' ? 'bn-digits' : ''}`}
                >
                  {t.insights.netSaved}:{' '}
                  {formatCurrency(metrics.netSaved, numeralMode, { sign: 'always' })}
                </p>
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                aria-label={t.insights.exportCsv}
                className="btn-ghost px-3 py-1.5 text-label-sm shrink-0"
              >
                <Download className="w-4 h-4 text-amber-glow" />
                <span>{t.insights.exportCsv}</span>
              </button>
            </div>

            {/* 3 Mini Stats */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10">
              <div className="well px-2.5 py-2 flex flex-col gap-0.5">
                <span className="text-[11px] text-ink-muted truncate">{t.home.monthIncome}</span>
                <span className={`num text-title-md text-income font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                  {formatCurrency(metrics.income, numeralMode)}
                </span>
              </div>

              <div className="well px-2.5 py-2 flex flex-col gap-0.5">
                <span className="text-[11px] text-ink-muted truncate">{t.home.monthSpent}</span>
                <span className={`num text-title-md text-amber-glow font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                  {formatCurrency(metrics.expense, numeralMode)}
                </span>
              </div>

              <div className="well px-2.5 py-2 flex flex-col gap-0.5">
                <span className="text-[11px] text-ink-muted truncate">{t.insights.dailyAvg}</span>
                <span className={`num text-title-md text-ink-strong font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                  {formatCurrency(metrics.dailyAvg, numeralMode)}
                </span>
              </div>
            </div>

            {/* Highest Day & vs Last Month Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange/15 border border-orange/35 px-3 py-1 text-amber-glow text-label-sm">
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span className={numeralMode === 'bn' ? 'bn-digits' : ''}>
                  {t.insights.highestDay}:{' '}
                  {metrics.highestDay
                    ? `${formatShortDate(metrics.highestDay.dateKey, lang, numeralMode)} (${formatCurrency(
                        metrics.highestDay.amount,
                        numeralMode
                      )})`
                    : t.insights.noHighestDay}
                </span>
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-label-sm border ${
                  metrics.deltaPercent === null
                    ? 'chip text-ink-muted'
                    : metrics.deltaPercent > 0
                      ? 'bg-over/15 border-over/35 text-over'
                      : 'bg-income/15 border-income/35 text-income'
                }`}
              >
                {metrics.deltaPercent !== null ? (
                  <>
                    {metrics.deltaPercent > 0 ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    )}
                    <span className={`num ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                      {formatDigits(Math.abs(metrics.deltaPercent), numeralMode)}%{' '}
                      {metrics.deltaPercent > 0 ? t.insights.spentMore : t.insights.spentLess} ({t.insights.vsLastMonth})
                    </span>
                  </>
                ) : (
                  <span>{t.insights.noLastMonthData}</span>
                )}
              </span>
            </div>
          </section>

          {/* Income Breakdown by Source */}
          <section className="glass p-card-pad flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-title-md text-ink font-semibold">{t.insights.incomeBySource}</h2>
              <span className={`num text-label-lg text-income font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                {metrics.income > 0
                  ? formatCurrency(metrics.income, numeralMode, { sign: 'always' })
                  : formatCurrency(0, numeralMode)}
              </span>
            </div>

            {metrics.incomeBySource.length === 0 ? (
              <p className="text-body-sm text-ink-muted py-2">{t.insights.noIncome}</p>
            ) : (
              <div className="flex flex-col gap-3">
                {metrics.incomeBySource.map((item, idx) => {
                  const pct = metrics.income > 0 ? Math.round((item.amount / metrics.income) * 100) : 0;
                  const barCls = idx === 0 ? 'bg-income shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-wallet-bank shadow-[0_0_10px_rgba(56,189,248,0.45)]';
                  return (
                    <div key={item.source} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-body-sm text-ink truncate">{item.source}</span>
                        <span className={`num text-label-lg text-ink-strong font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                          {formatCurrency(item.amount, numeralMode)}
                        </span>
                      </div>
                      <div className="progress-track h-2">
                        <div className={`h-full rounded-full ${barCls}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Essential vs Optional Split */}
          <section className="glass p-card-pad flex flex-col gap-3">
            <h2 className="text-title-md text-ink font-semibold">{t.insights.essentialVsOptional}</h2>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="well p-3 flex flex-col gap-1">
                <span className="text-label-sm text-income">{t.tags.essential}</span>
                <span className={`num text-title-md text-ink-strong font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                  {formatCurrency(metrics.essentialTotal, numeralMode)}
                </span>
                <span className={`num text-body-sm text-ink-muted ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                  {formatDigits(essentialPct, numeralMode)}%
                </span>
              </div>

              <div className="well p-3 flex flex-col gap-1">
                <span className="text-label-sm text-warn">{t.tags.optional}</span>
                <span className={`num text-title-md text-ink-strong font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                  {formatCurrency(metrics.optionalTotal, numeralMode)}
                </span>
                <span className={`num text-body-sm text-ink-muted ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                  {formatDigits(optionalPct, numeralMode)}%
                </span>
              </div>
            </div>

            {metrics.expense > 0 && (
              <div className="progress-track h-2 flex">
                <div className="h-full bg-income" style={{ width: `${essentialPct}%` }} />
                <div className="h-full bg-warn" style={{ width: `${optionalPct}%` }} />
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
