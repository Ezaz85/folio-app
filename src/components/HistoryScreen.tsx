import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Search, Trash2, TrendingUp } from 'lucide-react';
import { CATEGORY_META } from '../constants';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import type { Transaction } from '../types';
import { formatCurrency, formatDateHeader, formatTime, toLocalDateKey, toLocalMonthKey } from '../utils/format';

type HistoryFilter =
  | 'all'
  | 'income'
  | 'expense'
  | 'transfer'
  | 'auto'
  | 'cash'
  | 'bkash'
  | 'nagad'
  | 'bank';

interface HistoryScreenProps {
  selectedMonth: string;
  onEditTransaction: (tx: Transaction) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ selectedMonth, onEditTransaction }) => {
  const { lang, numeralMode, t } = useLanguage();
  const { snapshot, deleteTransaction } = useData();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const todayKey = toLocalDateKey(new Date());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return snapshot.transactions
      .filter((tx) => toLocalMonthKey(tx.occurredAt) === selectedMonth)
      .filter((tx) => {
        if (filter === 'income' && tx.type !== 'income') return false;
        if (filter === 'expense' && tx.type !== 'expense') return false;
        if (filter === 'transfer' && tx.type !== 'transfer') return false;
        if (filter === 'auto' && !tx.isAuto) return false;
        if (filter === 'cash' || filter === 'bkash' || filter === 'nagad' || filter === 'bank') {
          if (tx.walletCode !== filter && tx.toWalletCode !== filter) return false;
        }
        if (!q) return true;
        const catLabel = tx.categoryCode ? t.categories[tx.categoryCode].toLowerCase() : '';
        const walletLabel = t.wallets[tx.walletCode].toLowerCase();
        const toWalletLabel = tx.toWalletCode ? t.wallets[tx.toWalletCode].toLowerCase() : '';
        const haystack = [
          tx.note || '',
          tx.source || '',
          catLabel,
          walletLabel,
          toWalletLabel,
          String(tx.amount),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  }, [filter, query, selectedMonth, snapshot.transactions, t.categories, t.wallets]);

  const groups = useMemo(() => {
    const map = new Map<string, { dateKey: string; items: Transaction[]; expenseTotal: number }>();
    for (const tx of filtered) {
      const key = toLocalDateKey(tx.occurredAt);
      let grp = map.get(key);
      if (!grp) {
        grp = { dateKey: key, items: [], expenseTotal: 0 };
        map.set(key, grp);
      }
      grp.items.push(tx);
      if (tx.type === 'expense') {
        grp.expenseTotal += Number(tx.amount) || 0;
      }
    }
    return Array.from(map.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [filtered]);

  const chips: { key: HistoryFilter; label: string }[] = [
    { key: 'all', label: t.common.all },
    { key: 'income', label: t.txTypes.income },
    { key: 'expense', label: t.txTypes.expense },
    { key: 'transfer', label: t.txTypes.transfer },
    { key: 'auto', label: t.history.autoAddedFilter },
    { key: 'cash', label: t.wallets.cash },
    { key: 'bkash', label: t.wallets.bkash },
    { key: 'nagad', label: t.wallets.nagad },
    { key: 'bank', label: t.wallets.bank },
  ];

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm(t.common.confirmDelete)) {
      deleteTransaction(id);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Frosted Search Bar */}
      <div className="glass-pill flex items-center gap-2.5 px-4 py-2.5">
        <Search className="w-4 h-4 text-ink-muted shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.history.searchPlaceholder}
          className="w-full bg-transparent outline-none text-body-md text-ink placeholder:text-ink-muted"
        />
      </div>

      {/* Horizontal Filter Chips */}
      <div
        role="group"
        aria-label="Filter transactions"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-page-margin px-page-margin py-0.5"
      >
        {chips.map((c) => {
          const active = filter === c.key;
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(c.key)}
              className={`px-3.5 py-1.5 text-label-sm shrink-0 transition-colors duration-state-change ${
                active ? 'chip-active font-semibold' : 'pill-solid text-ink-muted hover:text-ink'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Date-grouped Cards */}
      {groups.length === 0 ? (
        <div className="glass p-8 text-center text-body-md text-ink-muted">{t.history.empty}</div>
      ) : (
        groups.map((grp) => (
          <section key={grp.dateKey} className="glass p-card-pad flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-title-md text-ink font-semibold">
                {formatDateHeader(grp.dateKey, lang, numeralMode, todayKey)}
              </h2>
              <span
                className={`num text-label-sm text-amber-glow ${numeralMode === 'bn' ? 'bn-digits' : ''}`}
              >
                {t.history.expenseTotalPrefix} {formatCurrency(grp.expenseTotal, numeralMode)}
              </span>
            </div>

            <ul className="divide-y divide-white/10">
              {grp.items.map((tx) => {
                const catCode = tx.categoryCode ?? 'others';
                const Icon =
                  tx.type === 'transfer'
                    ? ArrowLeftRight
                    : tx.type === 'income'
                      ? TrendingUp
                      : CATEGORY_META[catCode].icon;

                const iconStyle =
                  tx.type === 'income'
                    ? 'bg-income/15 border-income/30 text-income'
                    : tx.type === 'transfer'
                      ? 'bg-wallet-bank/15 border-wallet-bank/30 text-wallet-bank'
                      : 'well text-amber-glow';

                const primaryTitle =
                  tx.type === 'transfer'
                    ? `${t.wallets[tx.walletCode]} ${t.history.transferArrow} ${t.wallets[tx.toWalletCode ?? tx.walletCode]}`
                    : tx.note || tx.source || (tx.categoryCode ? t.categories[tx.categoryCode] : t.txTypes[tx.type]);

                const signedAmount =
                  tx.type === 'income'
                    ? formatCurrency(tx.amount, numeralMode, { sign: 'always' })
                    : tx.type === 'expense'
                      ? formatCurrency(-tx.amount, numeralMode, { sign: 'always' })
                      : formatCurrency(tx.amount, numeralMode);

                return (
                  <li key={tx.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left"
                    >
                      <span
                        className={`w-10 h-10 rounded-md border inline-flex items-center justify-center shrink-0 ${iconStyle}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-title-md text-ink font-medium truncate">{primaryTitle}</span>
                          {tx.isAuto && (
                            <span className="rounded-full bg-orange/15 border border-orange/40 px-2 py-0.5 text-[11px] leading-tight text-amber-glow">
                              {t.common.auto}
                            </span>
                          )}
                        </div>
                        <span className="text-body-sm text-ink-muted truncate">
                          {t.wallets[tx.walletCode]}
                          {tx.categoryCode ? ` · ${t.categories[tx.categoryCode]}` : ''} ·{' '}
                          {formatTime(tx.occurredAt, numeralMode)}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`num text-title-md font-semibold ${
                          tx.type === 'income'
                            ? 'text-income'
                            : tx.type === 'transfer'
                              ? 'text-wallet-bank'
                              : 'text-ink-strong'
                        } ${numeralMode === 'bn' ? 'bn-digits' : ''}`}
                      >
                        {signedAmount}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, tx.id)}
                        aria-label={t.common.delete}
                        className="w-7 h-7 rounded-full text-ink-faint hover:text-over hover:bg-over/10 inline-flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  );
};
