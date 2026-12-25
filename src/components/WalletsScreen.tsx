import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Globe,
  Hash,
  LogOut,
  Pencil,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { WALLET_META } from '../constants';
import { supabaseConfigError } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import { WALLET_CODES, type RecurringRule, type WalletCode } from '../types';
import { exportJsonBackup, exportTransactionsCsv, validateBackupJson } from '../utils/export';
import { formatCurrency, formatDigits } from '../utils/format';

interface WalletsScreenProps {
  walletBalances: Record<WalletCode, number>;
  selectedMonth: string;
  onOpenRuleModal: (rule: RecurringRule | null) => void;
  onOpenBudgetModal: () => void;
}

export const WalletsScreen: React.FC<WalletsScreenProps> = ({
  walletBalances,
  selectedMonth,
  onOpenRuleModal,
  onOpenBudgetModal,
}) => {
  const { lang, numeralMode, t, setLang, setNumeralMode } = useLanguage();
  const { isCloudMode, signOut } = useAuth();
  const {
    snapshot,
    toggleRule,
    updateWalletOpeningBalance,
    updateSettings,
    markBackupDone,
    importBackup,
    showToast,
  } = useData();

  const [editingWallet, setEditingWallet] = useState<WalletCode | null>(null);
  const [openingInput, setOpeningInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const startEditWallet = (code: WalletCode) => {
    const w = snapshot.wallets.find((item) => item.code === code);
    setEditingWallet(code);
    setOpeningInput(String(w?.openingBalance ?? 0));
  };

  const commitWalletOpening = async () => {
    if (!editingWallet) return;
    const val = Number(openingInput);
    if (Number.isFinite(val)) {
      await updateWalletOpeningBalance(editingWallet, val);
    }
    setEditingWallet(null);
  };

  // Show 14-day backup reminder if lastBackupAt is null or older than 14 days
  const needsBackupReminder = (() => {
    if (snapshot.transactions.length === 0 && snapshot.rules.length === 0) return false;
    if (!snapshot.settings.lastBackupAt) return true;
    const diffMs = Date.now() - new Date(snapshot.settings.lastBackupAt).getTime();
    return diffMs > 14 * 24 * 60 * 60 * 1000;
  })();

  const handleExportJson = async () => {
    exportJsonBackup(snapshot);
    await markBackupDone();
    showToast(t.walletsScreen.backupSuccess, 'ok');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const validated = validateBackupJson(text);
      await importBackup(validated);
      showToast(t.walletsScreen.importSuccess, 'ok');
    } catch {
      showToast(t.walletsScreen.importError, 'err');
    }
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Local Preview Mode / Config Diagnostic Banner if Supabase env vars are missing or invalid */}
      {!isCloudMode && (
        <div className="glass px-4 py-2.5 border border-warn/35 bg-warn/10 flex items-start gap-2.5 text-warn">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-body-sm">{t.walletsScreen.localBanner}</span>
            {supabaseConfigError && (
              <span className="text-[11px] font-mono text-warn/80 break-words">
                {supabaseConfigError}
              </span>
            )}
          </div>
        </div>
      )}

      {/* 14-day Backup Reminder Banner */}
      {needsBackupReminder && (
        <div className="glass glass-alert px-4 py-2.5 flex items-center justify-between gap-2.5">
          <span className="text-body-sm text-amber-glow">{t.walletsScreen.backupWarning}</span>
          <button
            type="button"
            onClick={handleExportJson}
            className="rounded-full bg-orange text-obsidian font-semibold px-3 py-1 text-label-sm shrink-0"
          >
            JSON
          </button>
        </div>
      )}

      {/* 2x2 Smoked Glass Wallet Cards */}
      <section aria-label={t.home.walletsTitle} className="grid grid-cols-2 gap-2.5 items-stretch">
        {WALLET_CODES.map((code) => {
          const meta = WALLET_META[code];
          const Icon = meta.icon;
          const bal = walletBalances[code] || 0;
          const wRecord = snapshot.wallets.find((w) => w.code === code);
          const isEditing = editingWallet === code;

          return (
            <article
              key={code}
              className="glass p-gutter-md flex flex-col justify-between gap-3"
              style={{
                borderColor: `rgba(${meta.rgb}, 0.42)`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `rgba(${meta.rgb}, 0.15)`,
                    border: `1px solid rgba(${meta.rgb}, 0.35)`,
                    color: meta.color,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </span>

                <button
                  type="button"
                  onClick={() => startEditWallet(code)}
                  aria-label={`${t.walletsScreen.editBalance} ${t.wallets[code]}`}
                  className="w-7 h-7 rounded-full well inline-flex items-center justify-center text-ink-muted hover:text-ink"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-ink-muted">{t.wallets[code]}</span>
                <span
                  className={`num text-headline-md text-ink-strong font-bold ${
                    numeralMode === 'bn' ? 'bn-digits' : ''
                  }`}
                >
                  {formatCurrency(bal, numeralMode, { sign: bal < 0 ? 'auto' : 'none' })}
                </span>

                {isEditing ? (
                  <div className="flex items-center gap-1 mt-1.5">
                    <input
                      type="number"
                      step="any"
                      value={openingInput}
                      onChange={(e) => setOpeningInput(e.target.value)}
                      className="w-full min-w-0 rounded-lg bg-white/10 border border-orange/60 px-2 py-1 text-body-sm num text-ink outline-none"
                    />
                    <button
                      type="button"
                      onClick={commitWalletOpening}
                      className="w-7 h-7 rounded-lg bg-orange text-obsidian inline-flex items-center justify-center shrink-0"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className={`text-[11px] text-ink-faint ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                    {t.walletsScreen.openingBalance}:{' '}
                    <span className="num">{formatCurrency(wRecord?.openingBalance ?? 0, numeralMode)}</span>
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Recurring / Auto-Add Rules */}
      <section aria-label={t.walletsScreen.rulesTitle} className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title-md text-ink font-semibold">{t.walletsScreen.rulesTitle}</h2>
          <button
            type="button"
            onClick={() => onOpenRuleModal(null)}
            className="rounded-full bg-orange text-obsidian font-semibold px-3 py-1.5 text-label-sm shadow-glow-orange-sm active:scale-95 transition-transform shrink-0"
          >
            {t.walletsScreen.newRule}
          </button>
        </div>

        {snapshot.rules.length === 0 ? (
          <div className="glass p-5 text-center flex flex-col gap-1">
            <p className="text-title-md text-ink">{t.walletsScreen.noRules}</p>
            <p className="text-body-sm text-ink-muted">{t.walletsScreen.noRulesDesc}</p>
          </div>
        ) : (
          snapshot.rules.map((rule) => {
            const scheduleText =
              rule.frequency === 'monthly'
                ? t.walletsScreen.monthlyScheduleFmt.replace('{day}', formatDigits(rule.dayOfPeriod, numeralMode))
                : t.walletsScreen.weeklyScheduleFmt.replace('{day}', t.weekdays[rule.dayOfPeriod % 7] || '');

            return (
              <article
                key={rule.id}
                className="glass p-gutter-md flex flex-col gap-2.5"
                style={{
                  borderTopColor: 'rgba(255, 107, 0, 0.35)',
                  borderLeftColor: 'rgba(255, 107, 0, 0.35)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRuleModal(rule)}
                    className="flex flex-col gap-0.5 min-w-0 text-left flex-1"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-title-md text-ink font-semibold">{rule.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] leading-tight border ${
                          rule.mode === 'auto'
                            ? 'bg-orange/15 border-orange/40 text-amber-glow'
                            : 'bg-warn/15 border-warn/35 text-warn'
                        }`}
                      >
                        {rule.mode === 'auto' ? t.common.auto : t.common.askFirst}
                      </span>
                    </div>
                    <span className={`text-body-sm text-ink-muted ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                      {scheduleText} · {t.wallets[rule.walletCode]}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.isActive}
                    aria-label={rule.title}
                    onClick={() => toggleRule(rule.id)}
                    className={`relative inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors duration-state-change shrink-0 ${
                      rule.isActive ? 'bg-orange shadow-glow-orange-sm' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full bg-ink-strong transition-transform duration-state-change ${
                        rule.isActive ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-label-sm text-ink-muted">{t.common.amount}</span>
                  <span
                    className={`num text-title-md font-semibold ${
                      rule.type === 'income' ? 'text-income' : 'text-ink-strong'
                    } ${numeralMode === 'bn' ? 'bn-digits' : ''}`}
                  >
                    {formatCurrency(rule.type === 'income' ? rule.amount : -rule.amount, numeralMode, {
                      sign: 'always',
                    })}
                  </span>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Settings & Backup */}
      <section aria-label={t.walletsScreen.settingsTitle} className="glass p-card-pad flex flex-col gap-gutter-sm">
        <h2 className="text-title-md text-ink font-semibold">{t.walletsScreen.settingsTitle}</h2>

        <ul className="divide-y divide-white/10">
          {/* Monthly Budgets */}
          <li>
            <button
              type="button"
              onClick={onOpenBudgetModal}
              className="w-full py-3 first:pt-1 flex items-center justify-between gap-3 text-left hover:opacity-90"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-md well inline-flex items-center justify-center text-orange shrink-0">
                  <SlidersHorizontal className="w-4 h-4" />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-body-md text-ink">{t.walletsScreen.budgetsTitle}</span>
                  <span className={`num text-body-sm text-ink-muted ${numeralMode === 'bn' ? 'bn-digits' : ''}`}>
                    {snapshot.settings.overallMonthlyBudget > 0
                      ? formatCurrency(snapshot.settings.overallMonthlyBudget, numeralMode)
                      : t.insights.unbudgeted}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
            </button>
          </li>

          {/* Language Toggle */}
          <li className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-md well inline-flex items-center justify-center text-amber-glow shrink-0">
                <Globe className="w-4 h-4" />
              </span>
              <span className="text-body-md text-ink">{t.walletsScreen.languageLabel}</span>
            </div>

            <div className="inline-flex items-center rounded-full bg-white/5 border border-white/15 p-0.5 shrink-0">
              {(['bn', 'en'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    setLang(l);
                    updateSettings({ lang: l });
                  }}
                  className={`rounded-full px-2.5 py-1 text-label-sm ${
                    lang === l ? 'bg-orange text-obsidian font-semibold' : 'text-ink-muted'
                  }`}
                >
                  {t.langNames[l]}
                </button>
              ))}
            </div>
          </li>

          {/* Digit Format Toggle */}
          <li className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-md well inline-flex items-center justify-center text-wallet-bank shrink-0">
                <Hash className="w-4 h-4" />
              </span>
              <span className="text-body-md text-ink">{t.walletsScreen.numeralLabel}</span>
            </div>

            <div className="inline-flex items-center rounded-full bg-white/5 border border-white/15 p-0.5 shrink-0">
              {(['en', 'bn'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setNumeralMode(m);
                    updateSettings({ numeralMode: m });
                  }}
                  className={`rounded-full px-2.5 py-1 text-label-sm ${
                    numeralMode === m ? 'bg-orange text-obsidian font-semibold' : 'text-ink-muted'
                  }`}
                >
                  {m === 'en' ? '123' : '১২৩'}
                </button>
              ))}
            </div>
          </li>

          {/* Nightly Reminder Preference */}
          <li className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-md well inline-flex items-center justify-center text-warn shrink-0">
                <Bell className="w-4 h-4" />
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-body-md text-ink">{t.walletsScreen.nightlyReminderLabel}</span>
                <input
                  type="time"
                  value={snapshot.settings.nightlyReminderTime}
                  onChange={(e) => updateSettings({ nightlyReminderTime: e.target.value })}
                  className="bg-transparent text-body-sm text-ink-muted outline-none w-24"
                />
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={snapshot.settings.nightlyReminderEnabled}
              onClick={() =>
                updateSettings({ nightlyReminderEnabled: !snapshot.settings.nightlyReminderEnabled })
              }
              className={`relative inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors duration-state-change shrink-0 ${
                snapshot.settings.nightlyReminderEnabled ? 'bg-orange shadow-glow-orange-sm' : 'bg-white/15'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full bg-ink-strong transition-transform duration-state-change ${
                  snapshot.settings.nightlyReminderEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </li>

          {/* Export CSV */}
          <li>
            <button
              type="button"
              onClick={() => {
                exportTransactionsCsv(snapshot.transactions, lang, selectedMonth);
                showToast(t.insights.csvExported, 'ok');
              }}
              className="w-full py-3 flex items-center justify-between gap-3 text-left hover:opacity-90"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-md well inline-flex items-center justify-center text-income shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </span>
                <span className="text-body-md text-ink">{t.walletsScreen.exportCsvBtn}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
            </button>
          </li>

          {/* Export JSON Backup */}
          <li>
            <button
              type="button"
              onClick={handleExportJson}
              className="w-full py-3 flex items-center justify-between gap-3 text-left hover:opacity-90"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-md well inline-flex items-center justify-center text-amber-glow shrink-0">
                  <Download className="w-4 h-4" />
                </span>
                <span className="text-body-md text-ink">{t.walletsScreen.exportJsonBtn}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
            </button>
          </li>

          {/* Import JSON Backup */}
          <li>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 last:pb-1 flex items-center justify-between gap-3 text-left hover:opacity-90"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-md well inline-flex items-center justify-center text-wallet-bank shrink-0">
                  <Upload className="w-4 h-4" />
                </span>
                <span className="text-body-md text-ink">{t.walletsScreen.importJsonBtn}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
            </button>
          </li>

          {/* Sign Out (when Supabase cloud auth is active) */}
          {isCloudMode && (
            <li>
              <button
                type="button"
                onClick={() => signOut()}
                className="w-full py-3 last:pb-1 flex items-center justify-between gap-3 text-left text-over hover:opacity-90"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-md bg-over/10 border border-over/30 inline-flex items-center justify-center text-over shrink-0">
                    <LogOut className="w-4 h-4" />
                  </span>
                  <span className="text-body-md">{t.walletsScreen.signOut}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-over/70 shrink-0" />
              </button>
            </li>
          )}
        </ul>
      </section>
    </div>
  );
};
