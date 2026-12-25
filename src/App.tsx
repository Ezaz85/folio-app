import React, { useMemo, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { BottomDock } from './components/BottomDock';
import { BudgetModal } from './components/BudgetModal';
import { HistoryScreen } from './components/HistoryScreen';
import { HomeScreen } from './components/HomeScreen';
import { InsightsScreen } from './components/InsightsScreen';
import { MonthPickerSheet } from './components/MonthPickerSheet';
import { QuickAddSheet } from './components/QuickAddSheet';
import { RuleModal } from './components/RuleModal';
import { TopBar } from './components/TopBar';
import { WalletsScreen } from './components/WalletsScreen';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import type { PendingItem, RecurringRule, TabKey, Transaction, TxDraft } from './types';
import {
  computeMonthMetrics,
  computeTotalBalance,
  computeWalletBalances,
  getSelectableMonths,
} from './utils/calculations';
import { formatCurrency, toLocalMonthKey } from './utils/format';

const FolioShell: React.FC = () => {
  const { user, loading: authLoading, isCloudMode } = useAuth();
  const { numeralMode } = useLanguage();
  const { snapshot, loading: dataLoading, toast } = useData();

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => toLocalMonthKey(new Date()));
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  // Quick Add / Edit Sheet state
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddDraft, setQuickAddDraft] = useState<TxDraft | null>(null);
  const [quickAddPending, setQuickAddPending] = useState<PendingItem | null>(null);

  // Rule & Budget modals
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RecurringRule | null>(null);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);

  const walletBalances = useMemo(
    () => computeWalletBalances(snapshot.wallets, snapshot.transactions),
    [snapshot.transactions, snapshot.wallets]
  );

  const totalBalance = useMemo(() => computeTotalBalance(walletBalances), [walletBalances]);

  const monthMetrics = useMemo(
    () =>
      computeMonthMetrics(
        snapshot.transactions,
        selectedMonth,
        snapshot.settings.overallMonthlyBudget,
        new Date()
      ),
    [selectedMonth, snapshot.settings.overallMonthlyBudget, snapshot.transactions]
  );

  const selectableMonths = useMemo(
    () => getSelectableMonths(snapshot.transactions, new Date()),
    [snapshot.transactions]
  );

  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange to-amber-glow text-obsidian font-bold text-xl flex items-center justify-center shadow-glow-orange animate-pulse">
          F
        </div>
      </div>
    );
  }

  if (isCloudMode && !user) {
    return <AuthScreen />;
  }

  const openNewQuickAdd = (prefill?: Partial<TxDraft>, pending?: PendingItem | null) => {
    setQuickAddDraft(
      prefill
        ? {
            type: prefill.type ?? 'expense',
            amount: prefill.amount ?? 0,
            categoryCode: prefill.categoryCode ?? 'food',
            tag: prefill.tag ?? 'essential',
            walletCode: prefill.walletCode ?? 'cash',
            toWalletCode: prefill.toWalletCode ?? null,
            source: prefill.source ?? null,
            note: prefill.note ?? null,
            occurredAt: prefill.occurredAt ?? new Date().toISOString(),
          }
        : null
    );
    setQuickAddPending(pending ?? null);
    setQuickAddOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setQuickAddDraft({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      categoryCode: tx.categoryCode,
      tag: tx.tag,
      walletCode: tx.walletCode,
      toWalletCode: tx.toWalletCode,
      source: tx.source,
      note: tx.note,
      occurredAt: tx.occurredAt,
      isAuto: tx.isAuto,
      ruleId: tx.ruleId,
      dedupeKey: tx.dedupeKey,
      createdAt: tx.createdAt,
    });
    setQuickAddPending(null);
    setQuickAddOpen(true);
  };

  const openRuleModal = (rule: RecurringRule | null) => {
    setEditingRule(rule);
    setRuleModalOpen(true);
  };

  return (
    <div className="relative min-h-dvh w-full max-w-md mx-auto overflow-x-hidden">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed toast-pos left-1/2 z-[60] max-w-[350px] w-max px-4 py-2 rounded-full text-label-sm font-medium glass-pill animate-toast-in ${
            toast.kind === 'err' ? 'border-over/50 text-over' : 'border-orange/50 text-amber-glow'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Main Scrollable Content */}
      <main className="relative z-10 px-page-margin pb-nav-safe flex flex-col gap-gutter-md">
        <TopBar
          mode={activeTab}
          selectedMonth={selectedMonth}
          onOpenMonthPicker={() => setMonthPickerOpen(true)}
          totalBalanceDisplay={formatCurrency(totalBalance, numeralMode, {
            sign: totalBalance < 0 ? 'auto' : 'none',
          })}
        />

        {dataLoading ? (
          <div className="flex flex-col gap-gutter-md animate-pulse">
            <div className="glass h-40" />
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="glass h-24" />
              <div className="glass h-24" />
            </div>
            <div className="glass h-56" />
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeScreen
                metrics={monthMetrics}
                walletBalances={walletBalances}
                onOpenQuickAdd={openNewQuickAdd}
                onEditTransaction={openEditTransaction}
                onNavigateHistory={() => setActiveTab('history')}
                onNavigateWallets={() => setActiveTab('wallets')}
                onOpenBudgetModal={() => setBudgetModalOpen(true)}
              />
            )}
            {activeTab === 'history' && (
              <HistoryScreen
                selectedMonth={selectedMonth}
                onEditTransaction={openEditTransaction}
              />
            )}
            {activeTab === 'insights' && (
              <InsightsScreen
                metrics={monthMetrics}
                onOpenBudgetModal={() => setBudgetModalOpen(true)}
              />
            )}
            {activeTab === 'wallets' && (
              <WalletsScreen
                walletBalances={walletBalances}
                selectedMonth={selectedMonth}
                onOpenRuleModal={openRuleModal}
                onOpenBudgetModal={() => setBudgetModalOpen(true)}
              />
            )}
          </>
        )}
      </main>

      {/* Floating Smoked Glass Pill Bottom Dock */}
      <BottomDock
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onQuickAdd={() => openNewQuickAdd()}
      />

      {/* Sheets & Modals */}
      <QuickAddSheet
        open={quickAddOpen}
        initialDraft={quickAddDraft}
        pendingItem={quickAddPending}
        onClose={() => {
          setQuickAddOpen(false);
          setQuickAddDraft(null);
          setQuickAddPending(null);
        }}
      />

      <MonthPickerSheet
        open={monthPickerOpen}
        months={selectableMonths}
        selectedMonth={selectedMonth}
        onSelect={setSelectedMonth}
        onClose={() => setMonthPickerOpen(false)}
      />

      <RuleModal
        open={ruleModalOpen}
        editingRule={editingRule}
        onClose={() => {
          setRuleModalOpen(false);
          setEditingRule(null);
        }}
      />

      <BudgetModal open={budgetModalOpen} onClose={() => setBudgetModalOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <DataProvider>
          <div className="ambient" aria-hidden="true" />
          <FolioShell />
        </DataProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
