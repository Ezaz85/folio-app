import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarClock, Delete, Edit3, Trash2, UserCheck, X } from 'lucide-react';
import { CATEGORY_META, WALLET_META } from '../constants';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CATEGORY_CODES,
  TX_TYPES,
  WALLET_CODES,
  type CategoryCode,
  type PendingItem,
  type Tag,
  type TxDraft,
  type TxType,
  type WalletCode,
} from '../types';
import { formatDigits, formatNumber, toLocalDateTimeInput } from '../utils/format';

interface QuickAddSheetProps {
  open: boolean;
  initialDraft: TxDraft | null;
  pendingItem: PendingItem | null;
  onClose: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace'] as const;

export const QuickAddSheet: React.FC<QuickAddSheetProps> = ({
  open,
  initialDraft,
  pendingItem,
  onClose,
}) => {
  const { numeralMode, t } = useLanguage();
  const { saveTransaction, deleteTransaction, showToast } = useData();

  const [type, setType] = useState<TxType>('expense');
  const [rawAmount, setRawAmount] = useState<string>('0');
  const [categoryCode, setCategoryCode] = useState<CategoryCode>('food');
  const [tag, setTag] = useState<Tag>('essential');
  const [walletCode, setWalletCode] = useState<WalletCode>('cash');
  const [toWalletCode, setToWalletCode] = useState<WalletCode>('bkash');
  const [source, setSource] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [dateTimeLocal, setDateTimeLocal] = useState<string>(() => toLocalDateTimeInput());
  const [submitting, setSubmitting] = useState(false);

  const isEdit = Boolean(initialDraft?.id);

  useEffect(() => {
    if (!open) return;
    if (initialDraft) {
      setType(initialDraft.type);
      setRawAmount(initialDraft.amount > 0 ? String(initialDraft.amount) : '0');
      setCategoryCode(initialDraft.categoryCode ?? 'food');
      setTag(initialDraft.tag ?? 'essential');
      setWalletCode(initialDraft.walletCode);
      setToWalletCode(
        initialDraft.toWalletCode ?? (initialDraft.walletCode === 'cash' ? 'bkash' : 'cash')
      );
      setSource(initialDraft.source ?? '');
      setNote(initialDraft.note ?? '');
      setDateTimeLocal(toLocalDateTimeInput(initialDraft.occurredAt || new Date()));
    } else {
      setType('expense');
      setRawAmount('0');
      setCategoryCode('food');
      setTag('essential');
      setWalletCode('cash');
      setToWalletCode('bkash');
      setSource('');
      setNote('');
      setDateTimeLocal(toLocalDateTimeInput(new Date()));
    }
  }, [initialDraft, open]);

  if (!open) return null;

  const handleKey = (key: (typeof KEYPAD_KEYS)[number]) => {
    if (key === 'backspace') {
      setRawAmount((cur) => (cur.length > 1 ? cur.slice(0, -1) : '0'));
      return;
    }
    if (key === '.') {
      setRawAmount((cur) => (cur.includes('.') ? cur : `${cur}.`));
      return;
    }
    setRawAmount((cur) => {
      if (cur === '0') return key;
      const [, dec] = cur.split('.');
      if (dec && dec.length >= 2) return cur;
      if (cur.length >= 9) return cur;
      return `${cur}${key}`;
    });
  };

  const formattedDisplay = (() => {
    if (rawAmount.includes('.')) {
      const [intPart, decPart] = rawAmount.split('.');
      const numInt = Number(intPart || '0');
      return `৳ ${formatNumber(numInt, numeralMode, 0)}.${formatDigits(decPart, numeralMode)}`;
    }
    const num = Number(rawAmount);
    return `৳ ${formatNumber(Number.isFinite(num) ? num : 0, numeralMode, 0)}`;
  })();

  const handleSubmit = async () => {
    const amount = Number(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast(t.quickAdd.zeroAmountError, 'err');
      return;
    }
    if (type === 'transfer' && walletCode === toWalletCode) {
      showToast(t.quickAdd.sameWalletError, 'err');
      return;
    }

    setSubmitting(true);
    try {
      const occurredAt = dateTimeLocal ? new Date(dateTimeLocal).toISOString() : new Date().toISOString();
      await saveTransaction(
        {
          id: initialDraft?.id,
          type,
          amount,
          categoryCode: type === 'expense' ? categoryCode : null,
          tag: type === 'expense' ? tag : null,
          walletCode,
          toWalletCode: type === 'transfer' ? toWalletCode : null,
          source: type === 'income' ? source.trim() || null : null,
          note: note.trim() || null,
          occurredAt,
          isAuto: initialDraft?.isAuto,
          ruleId: initialDraft?.ruleId,
          dedupeKey: initialDraft?.dedupeKey,
          createdAt: initialDraft?.createdAt,
        },
        pendingItem
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!initialDraft?.id) return;
    if (!window.confirm(t.common.confirmDelete)) return;
    setSubmitting(true);
    try {
      await deleteTransaction(initialDraft.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? t.quickAdd.titleEdit : t.quickAdd.titleNew}
        className="w-full max-w-md glass-sheet sheet-max flex flex-col animate-sheet-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Handle + Header */}
        <div className="px-page-margin pt-2.5 pb-1.5 flex items-center justify-between shrink-0">
          {isEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              aria-label={t.common.delete}
              className="w-8 h-8 rounded-full bg-over/15 border border-over/40 text-over inline-flex items-center justify-center active:scale-95"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <span className="w-8" />
          )}
          <div className="w-10 h-1 rounded-full bg-white/25" />
          <button type="button" onClick={onClose} aria-label={t.common.close} className="icon-btn w-8 h-8">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="px-page-margin pb-2 overflow-y-auto flex-1 flex flex-col gap-2.5">
          {/* Segmented Pill: Expense | Income | Transfer */}
          <div
            role="tablist"
            className="grid grid-cols-3 gap-1 rounded-full bg-white/5 border border-white/10 p-1 shrink-0"
          >
            {TX_TYPES.map((tp) => {
              const active = type === tp;
              return (
                <button
                  key={tp}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setType(tp)}
                  className={`rounded-full py-1.5 px-2 text-label-lg transition-colors duration-state-change ${
                    active ? 'chip-active font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {t.txTypes[tp]}
                </button>
              );
            })}
          </div>

          {/* Large Centered Amount Display */}
          <div className="flex items-center justify-center gap-1.5 py-0.5" aria-live="polite">
            <span
              className={`num text-display-lg-mobile text-ink-strong font-bold ${
                numeralMode === 'bn' ? 'bn-digits' : ''
              }`}
            >
              {formattedDisplay}
            </span>
            <span className="w-0.5 h-7 rounded-full bg-orange animate-pulse" aria-hidden="true" />
          </div>

          {/* Expense: 4x2 Category Grid + Essential/Optional */}
          {type === 'expense' && (
            <>
              <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={t.quickAdd.category}>
                {CATEGORY_CODES.map((code) => {
                  const Icon = CATEGORY_META[code].icon;
                  const active = categoryCode === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategoryCode(code)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 transition-all duration-state-change ${
                        active
                          ? 'bg-orange/20 border border-orange shadow-[0_0_16px_rgba(255,107,0,0.35)] text-amber-glow'
                          : 'tile text-ink-muted hover:bg-white/10 hover:text-ink'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[11px] leading-tight font-medium truncate max-w-full">
                        {t.categories[code]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-label-sm text-ink-muted">{t.quickAdd.typeTag}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={tag === 'essential'}
                    onClick={() => setTag('essential')}
                    className={`rounded-full px-3.5 py-1 text-label-sm border transition-colors ${
                      tag === 'essential'
                        ? 'bg-income/15 border-income/45 text-income font-semibold'
                        : 'chip text-ink-muted hover:text-ink'
                    }`}
                  >
                    {t.tags.essential}
                  </button>
                  <button
                    type="button"
                    aria-pressed={tag === 'optional'}
                    onClick={() => setTag('optional')}
                    className={`rounded-full px-3.5 py-1 text-label-sm border transition-colors ${
                      tag === 'optional'
                        ? 'bg-warn/15 border-warn/45 text-warn font-semibold'
                        : 'chip text-ink-muted hover:text-ink'
                    }`}
                  >
                    {t.tags.optional}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Income: Source Field */}
          {type === 'income' && (
            <div className="field flex items-center gap-2 py-2">
              <UserCheck className="w-4 h-4 text-income shrink-0" />
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder={t.quickAdd.sourcePlaceholder}
                className="w-full bg-transparent outline-none text-body-md text-ink placeholder:text-ink-muted"
              />
            </div>
          )}

          {/* Transfer: From Wallet -> To Wallet */}
          {type === 'transfer' ? (
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-label-sm text-ink-muted">{t.quickAdd.fromWallet}</span>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {WALLET_CODES.map((code) => {
                    const active = walletCode === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setWalletCode(code)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-label-sm shrink-0 transition-colors ${
                          active ? 'chip-active font-semibold' : 'chip text-ink-muted hover:text-ink'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: WALLET_META[code].color }}
                        />
                        {t.wallets[code]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 text-ink-muted text-label-sm">
                <ArrowRight className="w-4 h-4 text-orange" />
                <span>{t.quickAdd.toWallet}</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {WALLET_CODES.map((code) => {
                  const active = toWalletCode === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setToWalletCode(code)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-label-sm shrink-0 transition-colors ${
                        active ? 'chip-active font-semibold' : 'chip text-ink-muted hover:text-ink'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: WALLET_META[code].color }}
                      />
                      {t.wallets[code]}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Wallet Pills for Expense / Income */
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5" role="group" aria-label={t.quickAdd.wallet}>
              {WALLET_CODES.map((code) => {
                const active = walletCode === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWalletCode(code)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-label-sm shrink-0 transition-colors ${
                      active ? 'chip-active font-semibold' : 'chip text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: WALLET_META[code].color }}
                    />
                    {t.wallets[code]}
                  </button>
                );
              })}
            </div>
          )}

          {/* Note & Local Date-Time Row */}
          <div className="grid grid-cols-1 gap-2">
            <div className="field flex items-center gap-2 py-2">
              <Edit3 className="w-4 h-4 text-ink-muted shrink-0" />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.quickAdd.notePlaceholder}
                className="w-full bg-transparent outline-none text-body-md text-ink placeholder:text-ink-muted"
              />
            </div>

            <label className="field flex items-center justify-between gap-2 py-1.5">
              <span className="inline-flex items-center gap-1.5 text-label-sm text-ink-muted shrink-0">
                <CalendarClock className="w-4 h-4" />
                {t.quickAdd.dateTime}
              </span>
              <input
                type="datetime-local"
                value={dateTimeLocal}
                onChange={(e) => setDateTimeLocal(e.target.value)}
                className="bg-transparent outline-none text-label-sm text-ink text-right min-w-0"
              />
            </label>
          </div>
        </div>

        {/* Sticky Bottom Section: Glossy Orange Save + Dark Glass Keypad */}
        <div className="px-page-margin pt-2 pb-safe border-t border-white/10 flex flex-col gap-2 shrink-0 bg-obsidian/40">
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="btn-primary w-full py-2.5 text-label-lg"
          >
            {submitting
              ? t.common.saving
              : isEdit
                ? t.quickAdd.updateEntry
                : t.quickAdd.saveEntry}
          </button>

          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Numeric Keypad">
            {KEYPAD_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleKey(key)}
                aria-label={key === 'backspace' ? t.common.delete : key}
                className="tile py-2 text-title-md font-semibold text-ink hover:bg-white/10 active:scale-95 transition-transform duration-state-change inline-flex items-center justify-center num"
              >
                {key === 'backspace' ? (
                  <Delete className="w-5 h-5" />
                ) : (
                  <span className={numeralMode === 'bn' && key !== '.' ? 'bn-digits' : ''}>
                    {key === '.' ? '.' : formatDigits(key, numeralMode)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
