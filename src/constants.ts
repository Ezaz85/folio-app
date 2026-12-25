import {
  Bike,
  Coffee,
  HeartPulse,
  PiggyBank,
  Receipt,
  Shapes,
  ShoppingBag,
  UtensilsCrossed,
  Banknote,
  Smartphone,
  Zap,
  Landmark,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryCode, WalletCode } from './types';

export const CATEGORY_META: Record<CategoryCode, { icon: LucideIcon; color: string }> = {
  food: { icon: UtensilsCrossed, color: '#FF6B00' },
  transport: { icon: Bike, color: '#22C55E' },
  bills: { icon: Receipt, color: '#38BDF8' },
  shopping: { icon: ShoppingBag, color: '#FACC15' },
  health: { icon: HeartPulse, color: '#FF9500' },
  adda: { icon: Coffee, color: '#94A3B8' },
  savings: { icon: PiggyBank, color: '#A3E635' },
  others: { icon: Shapes, color: '#64748B' },
};

export const WALLET_META: Record<WalletCode, { icon: LucideIcon; color: string; rgb: string }> = {
  cash: { icon: Banknote, color: '#22C55E', rgb: '34, 197, 94' },
  bkash: { icon: Smartphone, color: '#E2136E', rgb: '226, 19, 110' },
  nagad: { icon: Zap, color: '#F7941D', rgb: '247, 148, 29' },
  bank: { icon: Landmark, color: '#38BDF8', rgb: '56, 189, 248' },
};

/** Budget usage colour thresholds. */
export function budgetColor(ratio: number): string {
  if (ratio > 0.95) return '#EF4444';
  if (ratio >= 0.75) return '#FACC15';
  return '#22C55E';
}

export const STORAGE_KEYS = {
  lang: 'folio:lang',
  numeral: 'folio:numeralMode',
  localData: 'folio:data:v1',
  cloudCache: (userId: string) => `folio:cache:v1:${userId}`,
  outbox: (userId: string) => `folio:outbox:v1:${userId}`,
} as const;
