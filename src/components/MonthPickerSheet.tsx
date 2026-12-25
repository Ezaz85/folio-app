import React from 'react';
import { Check, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMonthLabel } from '../utils/format';

interface MonthPickerSheetProps {
  open: boolean;
  months: string[];
  selectedMonth: string;
  onSelect: (monthKey: string) => void;
  onClose: () => void;
}

export const MonthPickerSheet: React.FC<MonthPickerSheetProps> = ({
  open,
  months,
  selectedMonth,
  onSelect,
  onClose,
}) => {
  const { lang, numeralMode, t } = useLanguage();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 animate-fade-in" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md glass-sheet px-5 pt-3 pb-safe animate-sheet-up sheet-max overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="w-8" />
          <div className="w-10 h-1 rounded-full bg-white/25" />
          <button type="button" onClick={onClose} aria-label={t.common.close} className="icon-btn w-8 h-8">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2 pb-2">
          {months.map((m) => {
            const active = m === selectedMonth;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  onSelect(m);
                  onClose();
                }}
                className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors duration-state-change ${
                  active ? 'chip-active font-semibold' : 'tile text-ink hover:bg-white/10'
                }`}
              >
                <span className={numeralMode === 'bn' ? 'bn-digits' : ''}>
                  {formatMonthLabel(m, lang, numeralMode)}
                </span>
                {active && <Check className="w-4 h-4 text-amber-glow" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
