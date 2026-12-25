import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_META } from '../constants';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import { CATEGORY_CODES, type CategoryCode } from '../types';
import { getBudgetMap } from '../utils/calculations';

interface BudgetModalProps {
  open: boolean;
  onClose: () => void;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({ open, onClose }) => {
  const { t } = useLanguage();
  const { snapshot, saveBudgets, showToast } = useData();

  const [overall, setOverall] = useState('');
  const [catLimits, setCatLimits] = useState<Record<CategoryCode, string>>({
    food: '',
    transport: '',
    bills: '',
    shopping: '',
    health: '',
    adda: '',
    savings: '',
    others: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setOverall(
      snapshot.settings.overallMonthlyBudget > 0 ? String(snapshot.settings.overallMonthlyBudget) : ''
    );
    const map = getBudgetMap(snapshot.budgets);
    const next: Record<CategoryCode, string> = {
      food: '',
      transport: '',
      bills: '',
      shopping: '',
      health: '',
      adda: '',
      savings: '',
      others: '',
    };
    for (const c of CATEGORY_CODES) {
      next[c] = map[c] > 0 ? String(map[c]) : '';
    }
    setCatLimits(next);
  }, [open, snapshot.budgets, snapshot.settings.overallMonthlyBudget]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const numericLimits = {} as Record<CategoryCode, number>;
      for (const c of CATEGORY_CODES) {
        numericLimits[c] = Math.max(0, Number(catLimits[c]) || 0);
      }
      await saveBudgets(Math.max(0, Number(overall) || 0), numericLimits);
      showToast(t.quickAdd.savedToast, 'ok');
      onClose();
    } finally {
      setSaving(false);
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
          <span className="w-8" />
          <h2 className="text-title-md text-ink-strong font-semibold">{t.walletsScreen.budgetsTitle}</h2>
          <button type="button" onClick={onClose} aria-label={t.common.close} className="icon-btn w-8 h-8">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-page-margin py-3 overflow-y-auto flex-1 flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="field-label">{t.walletsScreen.overallBudgetLabel}</span>
            <input
              type="number"
              min="0"
              step="any"
              value={overall}
              onChange={(e) => setOverall(e.target.value)}
              placeholder="15000"
              className="field num"
            />
          </label>

          <div className="flex flex-col gap-2 pt-1">
            <span className="field-label">{t.walletsScreen.categoryLimitsLabel}</span>
            <div className="grid grid-cols-1 gap-2">
              {CATEGORY_CODES.map((c) => {
                const Icon = CATEGORY_META[c].icon;
                return (
                  <label key={c} className="well px-3 py-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-body-md text-ink">
                      <Icon className="w-4 h-4 text-amber-glow" />
                      {t.categories[c]}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={catLimits[c]}
                      onChange={(e) => setCatLimits((cur) => ({ ...cur, [c]: e.target.value }))}
                      placeholder="0"
                      className="w-28 bg-transparent text-right num text-ink outline-none border-b border-white/15 focus:border-orange py-0.5"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-page-margin pt-2 pb-safe border-t border-white/10">
          <button type="submit" disabled={saving} className="btn-primary w-full py-3 text-label-lg">
            {saving ? t.common.saving : t.common.save}
          </button>
        </div>
      </form>
    </div>
  );
};
