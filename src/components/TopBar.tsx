import React from 'react';
import { Calendar, ChevronDown, RefreshCw } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMonthLabel, getGreeting } from '../utils/format';

interface TopBarProps {
  mode: 'home' | 'history' | 'insights' | 'wallets';
  selectedMonth: string;
  onOpenMonthPicker: () => void;
  totalBalanceDisplay?: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  selectedMonth,
  onOpenMonthPicker,
  totalBalanceDisplay,
}) => {
  const { lang, numeralMode, t, setLang } = useLanguage();
  const { syncState, refresh, updateSettings } = useData();

  const handleLangSwitch = (next: 'bn' | 'en') => {
    setLang(next);
    updateSettings({ lang: next });
  };

  const syncDotClass =
    syncState === 'synced'
      ? 'bg-income shadow-[0_0_8px_rgba(34,197,94,0.85)]'
      : syncState === 'syncing'
        ? 'bg-amber-glow animate-pulse shadow-[0_0_8px_rgba(255,149,0,0.85)]'
        : syncState === 'offline'
          ? 'bg-over shadow-[0_0_8px_rgba(239,68,68,0.8)]'
          : 'bg-warn shadow-[0_0_8px_rgba(250,204,21,0.75)]';

  const syncTitle =
    syncState === 'synced'
      ? t.common.synced
      : syncState === 'syncing'
        ? t.common.syncing
        : syncState === 'offline'
          ? t.common.offline
          : t.common.localMode;

  return (
    <header className="flex items-center justify-between gap-2 pt-safe-top">
      <div className="flex flex-col min-w-0">
        {mode === 'home' ? (
          <>
            <span className="text-body-sm text-ink-muted truncate">{getGreeting(lang)}</span>
            <h1 className="text-headline-md text-ink-strong tracking-tight font-bold truncate">
              {t.appName}
            </h1>
          </>
        ) : (
          <h1 className="text-headline-lg text-ink-strong tracking-tight font-bold truncate">
            {mode === 'history'
              ? t.history.title
              : mode === 'insights'
                ? t.insights.title
                : t.walletsScreen.title}
          </h1>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {/* Sync status / refresh pill */}
        <button
          type="button"
          onClick={() => refresh()}
          title={syncTitle}
          aria-label={syncTitle}
          className="glass-pill inline-flex items-center justify-center w-9 h-9 text-ink-muted hover:text-ink transition-colors duration-state-change active:scale-95 shrink-0"
        >
          <span className="relative flex items-center justify-center">
            <RefreshCw className={`w-4 h-4 ${syncState === 'syncing' ? 'animate-spin text-amber-glow' : ''}`} />
            <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${syncDotClass}`} />
          </span>
        </button>

        {/* Smoked-glass বাং | EN toggle */}
        <div
          role="group"
          aria-label={t.walletsScreen.languageLabel}
          className="glass-pill inline-flex items-center h-9 p-0.5 shrink-0"
        >
          <button
            type="button"
            aria-pressed={lang === 'bn'}
            onClick={() => handleLangSwitch('bn')}
            className={`rounded-full px-2.5 py-1 text-label-sm transition-colors duration-state-change ${
              lang === 'bn'
                ? 'bg-orange text-obsidian font-semibold shadow-glow-orange-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.langShort.bn}
          </button>
          <span className="text-white/25 text-xs px-0.5" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            aria-pressed={lang === 'en'}
            onClick={() => handleLangSwitch('en')}
            className={`rounded-full px-2 py-1 text-label-sm transition-colors duration-state-change ${
              lang === 'en'
                ? 'bg-orange text-obsidian font-semibold shadow-glow-orange-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.langShort.en}
          </button>
        </div>

        {/* Month selector pill OR Total balance pill on Wallets */}
        {mode === 'wallets' && totalBalanceDisplay ? (
          <div className="glass-pill inline-flex items-center gap-1.5 h-9 px-3 shrink-0">
            <span className="text-label-sm text-ink-muted">{t.common.total}</span>
            <span className={`num text-label-lg text-amber-glow font-semibold ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
              {totalBalanceDisplay}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenMonthPicker}
            className="glass-pill inline-flex items-center gap-1 h-9 px-2.5 text-ink hover:bg-white/10 transition-colors duration-state-change active:scale-95 shrink-0"
          >
            <Calendar className="w-3.5 h-3.5 text-orange shrink-0" />
            <span className={`text-label-sm whitespace-nowrap ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
              {formatMonthLabel(selectedMonth, lang, numeralMode)}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-ink-muted shrink-0" />
          </button>
        )}
      </div>
    </header>
  );
};
