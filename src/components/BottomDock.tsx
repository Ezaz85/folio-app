import React from 'react';
import { Home, PieChart, Plus, ReceiptText, Wallet } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { TabKey } from '../types';

interface BottomDockProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onQuickAdd: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({ activeTab, onSelectTab, onQuickAdd }) => {
  const { t } = useLanguage();

  const items: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'home', label: t.tabs.home, icon: Home },
    { key: 'history', label: t.tabs.history, icon: ReceiptText },
    { key: 'insights', label: t.tabs.insights, icon: PieChart },
    { key: 'wallets', label: t.tabs.wallets, icon: Wallet },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed dock-pos left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[366px] z-40 rounded-full glass-dock px-2.5 py-2"
    >
      <ul className="grid grid-cols-5 items-center">
        {items.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key;
          return (
            <li key={item.key}>
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(item.key)}
                className={`w-full flex flex-col items-center justify-center gap-0.5 py-1 transition-colors duration-state-change ${
                  active ? 'text-amber-glow' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] leading-tight font-medium whitespace-nowrap">{item.label}</span>
              </button>
            </li>
          );
        })}

        {/* Elevated Glowing Orange Central "+" Button */}
        <li className="flex justify-center">
          <button
            type="button"
            onClick={onQuickAdd}
            aria-label={t.quickAdd.titleNew}
            className="-mt-7 inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-orange to-amber-glow text-obsidian border-t border-l border-white/40 shadow-glow-orange transition-transform duration-state-change hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
        </li>

        {items.slice(2, 4).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key;
          return (
            <li key={item.key}>
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(item.key)}
                className={`w-full flex flex-col items-center justify-center gap-0.5 py-1 transition-colors duration-state-change ${
                  active ? 'text-amber-glow' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] leading-tight font-medium whitespace-nowrap">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
