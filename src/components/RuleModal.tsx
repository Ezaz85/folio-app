import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { WALLET_META } from '../constants';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CATEGORY_CODES,
  WALLET_CODES,
  type CategoryCode,
  type Frequency,
  type RecurringRule,
  type RuleMode,
  type Tag,
  type WalletCode,
} from '../types';
import { formatDigits } from '../utils/format';

interface RuleModalProps {
  open: boolean;
  editingRule: RecurringRule | null;
  onClose: () => void;
}

export const RuleModal: React.FC<RuleModalProps> = ({ open, editingRule, onClose }) => {
  const { numeralMode, t } = useLanguage();
  const { saveRule, deleteRule, showToast } = useData();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [walletCode, setWalletCode] = useState<WalletCode>('bkash');
  const [categoryCode, setCategoryCode] = useState<CategoryCode>('bills');
  const [tag, setTag] = useState<Tag>('essential');
  const [source, setSource] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('monthly');
  const [dayOfPeriod, setDayOfPeriod] = useState<number>(5);
  const [mode, setMode] = useState<RuleMode>('auto');
  const [isActive, setIsActive] = useState(true);
  const [runNow, setRunNow] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingRule) {
      setTitle(editingRule.title);
      setType(editingRule.type);
      setAmount(String(editingRule.amount));
      setWalletCode(editingRule.walletCode);
      setCategoryCode(editingRule.categoryCode ?? 'bills');
      setTag(editingRule.tag ?? 'essential');
      setSource(editingRule.source ?? '');
      setFrequency(editingRule.frequency);
      setDayOfPeriod(editingRule.dayOfPeriod);
      setMode(editingRule.mode);
      setIsActive(editingRule.isActive);
      setRunNow(false);
    } else {
      setTitle('');
      setType('income');
      setAmount('');
      setWalletCode('bkash');
      setCategoryCode('bills');
      setTag('essential');
      setSource('');
      setFrequency('monthly');
      setDayOfPeriod(5);
      setMode('auto');
      setIsActive(true);
      setRunNow(true);
    }
  }, [editingRule, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = Number(amount);
    if (!title.trim()) return;
    if (!Number.isFinite(numAmt) || numAmt <= 0) {
      showToast(t.quickAdd.zeroAmountError, 'err');
      return;
    }

    setSubmitting(true);
    try {
      await saveRule(
        {
          id: editingRule?.id,
          title: title.trim(),
          type,
          amount: numAmt,
          categoryCode: type === 'expense' ? categoryCode : null,
          tag: type === 'expense' ? tag : null,
          walletCode,
          source: source.trim() || null,
          frequency,
          dayOfPeriod:
            frequency === 'weekly'
              ? Math.max(0, Math.min(6, dayOfPeriod))
              : Math.max(1, Math.min(31, dayOfPeriod)),
          mode,
          isActive,
        },
        runNow
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editingRule) return;
    setSubmitting(true);
    try {
      await deleteRule(editingRule.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 animate-fade-in" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md glass-sheet sheet-max flex flex-col animate-sheet-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-page-margin pt-3 pb-2 flex items-center justify-between border-b border-white/10">
          {editingRule ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              aria-label={t.common.delete}
              className="w-8 h-8 rounded-full bg-over/15 border border-over/40 text-over inline-flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <span className="w-8" />
          )}
          <h2 className="text-title-md text-ink-strong font-semibold">
            {editingRule ? t.walletsScreen.editRule : t.walletsScreen.newRule}
          </h2>
          <button type="button" onClick={onClose} aria-label={t.common.close} className="icon-btn w-8 h-8">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-page-margin py-3 overflow-y-auto flex-1 flex flex-col gap-3">
          {/* Entry Type */}
          <div className="grid grid-cols-2 gap-1 rounded-full bg-white/5 border border-white/10 p-1">
            {(['income', 'expense'] as const).map((tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setType(tp)}
                className={`rounded-full py-1.5 text-label-lg transition-colors ${
                  type === tp ? 'chip-active font-semibold' : 'text-ink-muted'
                }`}
              >
                {t.txTypes[tp]}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1">
            <span className="field-label">{t.walletsScreen.ruleTitleLabel}</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.walletsScreen.ruleTitlePlaceholder}
              className="field"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="field-label">{t.common.amount} (৳)</span>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1000"
                className="field num"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="field-label">{t.common.source}</span>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="চাচা / আব্বু"
                className="field"
              />
            </label>
          </div>

          {/* Wallet */}
          <div className="flex flex-col gap-1">
            <span className="field-label">{t.quickAdd.wallet}</span>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {WALLET_CODES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setWalletCode(code)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-label-sm shrink-0 ${
                    walletCode === code ? 'chip-active font-semibold' : 'chip text-ink-muted'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: WALLET_META[code].color }} />
                  {t.wallets[code]}
                </button>
              ))}
            </div>
          </div>

          {/* Expense Category & Tag */}
          {type === 'expense' && (
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="field-label">{t.quickAdd.category}</span>
                <select
                  value={categoryCode}
                  onChange={(e) => setCategoryCode(e.target.value as CategoryCode)}
                  className="field bg-smoke"
                >
                  {CATEGORY_CODES.map((c) => (
                    <option key={c} value={c} className="bg-smoke text-ink">
                      {t.categories[c]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="field-label">{t.quickAdd.typeTag}</span>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value as Tag)}
                  className="field bg-smoke"
                >
                  <option value="essential" className="bg-smoke text-ink">
                    {t.tags.essential}
                  </option>
                  <option value="optional" className="bg-smoke text-ink">
                    {t.tags.optional}
                  </option>
                </select>
              </label>
            </div>
          )}

          {/* Frequency & Day */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <span className="field-label">{t.walletsScreen.frequencyLabel}</span>
              <div className="grid grid-cols-2 gap-1 rounded-full bg-white/5 border border-white/10 p-1">
                {(['monthly', 'weekly'] as const).map((fq) => (
                  <button
                    key={fq}
                    type="button"
                    onClick={() => {
                      setFrequency(fq);
                      setDayOfPeriod(fq === 'weekly' ? 6 : 5);
                    }}
                    className={`rounded-full py-1.5 text-label-sm ${
                      frequency === fq ? 'chip-active font-semibold' : 'text-ink-muted'
                    }`}
                  >
                    {t.frequencies[fq]}
                  </button>
                ))}
              </div>
            </div>

            {frequency === 'weekly' ? (
              <label className="flex flex-col gap-1">
                <span className="field-label">{t.walletsScreen.weekdayLabel}</span>
                <select
                  value={dayOfPeriod}
                  onChange={(e) => setDayOfPeriod(Number(e.target.value))}
                  className="field bg-smoke"
                >
                  {t.weekdays.map((wName, idx) => (
                    <option key={idx} value={idx} className="bg-smoke text-ink">
                      {wName}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="flex flex-col gap-1">
                <span className="field-label">{t.walletsScreen.dayOfMonthLabel}</span>
                <select
                  value={dayOfPeriod}
                  onChange={(e) => setDayOfPeriod(Number(e.target.value))}
                  className="field bg-smoke"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d} className="bg-smoke text-ink">
                      {formatDigits(d, numeralMode)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Mode: auto vs confirm */}
          <div className="flex flex-col gap-1">
            <span className="field-label">{t.walletsScreen.modeLabel}</span>
            <div className="grid grid-cols-2 gap-2">
              {(['auto', 'confirm'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-2xl px-3 py-2 text-label-sm border text-center ${
                    mode === m ? 'chip-active font-semibold' : 'tile text-ink-muted'
                  }`}
                >
                  {t.ruleModes[m]}
                </button>
              ))}
            </div>
          </div>

          {!editingRule && (
            <label className="flex items-center justify-between gap-3 pt-1">
              <span className="text-body-sm text-ink-muted">{t.walletsScreen.runNowLabel}</span>
              <input
                type="checkbox"
                checked={runNow}
                onChange={(e) => setRunNow(e.target.checked)}
                className="w-5 h-5 accent-orange rounded"
              />
            </label>
          )}
        </div>

        <div className="px-page-margin pt-2 pb-safe border-t border-white/10">
          <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-label-lg">
            {submitting ? t.common.saving : t.common.save}
          </button>
        </div>
      </form>
    </div>
  );
};
