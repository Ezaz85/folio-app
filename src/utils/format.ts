import type { Lang, NumeralMode } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

export function toBanglaDigits(input: string): string {
  return input.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatDigits(input: string | number, mode: NumeralMode): string {
  const str = String(input);
  return mode === 'bn' ? toBanglaDigits(str) : str;
}

/**
 * Formats numbers using South Asian / Bangladeshi grouping (e.g., 1,25,000 or 1,250)
 * or standard grouping cleanly with `en-IN` grouping and optional Bangla digits.
 */
export function formatNumber(value: number, numeralMode: NumeralMode = 'en', maxDecimals = 0): string {
  const rounded = maxDecimals === 0 ? Math.round(value) : Number(value.toFixed(maxDecimals));
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(rounded);
  return formatDigits(formatted, numeralMode);
}

/**
 * Formats BDT currency with a space after `৳` (`৳ 850`, `+৳ 1,000`, `-৳ 240`).
 */
export function formatCurrency(
  amount: number,
  numeralMode: NumeralMode = 'en',
  opts?: { sign?: 'auto' | 'always' | 'none'; decimals?: number }
): string {
  const signMode = opts?.sign ?? 'none';
  const decimals = opts?.decimals ?? (Number.isInteger(amount) ? 0 : 2);
  const absFormatted = formatNumber(Math.abs(amount), numeralMode, decimals);

  if (signMode === 'always') {
    const prefix = amount > 0 ? '+' : amount < 0 ? '-' : '';
    return `${prefix}৳ ${absFormatted}`;
  }
  if (signMode === 'auto' && amount < 0) {
    return `-৳ ${absFormatted}`;
  }
  return `৳ ${absFormatted}`;
}

/**
 * UTC+6 safe local date key (`YYYY-MM-DD`).
 * NEVER uses `toISOString().slice(0, 10)` because Bangladesh is UTC+6
 * and 00:00–05:59 local time shifts to the previous UTC day.
 */
export function toLocalDateKey(input: Date | string | number): string {
  const d = input instanceof Date ? input : new Date(input);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Local month key (`YYYY-MM`).
 */
export function toLocalMonthKey(input: Date | string | number = new Date()): string {
  const d = input instanceof Date ? input : new Date(input);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/**
 * Returns local `YYYY-MM-DDTHH:mm` for `<input type="datetime-local">`.
 */
export function toLocalDateTimeInput(input: Date | string = new Date()): string {
  const d = input instanceof Date ? input : new Date(input);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${hh}:${mm}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDaysLocal(dateKey: string, delta: number): string {
  const d = parseLocalDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toLocalDateKey(d);
}

export function daysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

export function getPreviousMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return toLocalMonthKey(d);
}

export function formatMonthLabel(monthKey: string, lang: Lang, numeralMode: NumeralMode): string {
  const [y, m] = monthKey.split('-').map(Number);
  const monthName = TRANSLATIONS[lang].months[(m || 1) - 1] ?? '';
  return `${monthName} ${formatDigits(y, numeralMode)}`;
}

export function formatDateHeader(
  dateKey: string,
  lang: Lang,
  numeralMode: NumeralMode,
  todayKey = toLocalDateKey(new Date())
): string {
  const t = TRANSLATIONS[lang];
  if (dateKey === todayKey) return t.common.today;
  if (dateKey === addDaysLocal(todayKey, -1)) return t.common.yesterday;
  const d = parseLocalDateKey(dateKey);
  const day = formatDigits(d.getDate(), numeralMode);
  const month = t.months[d.getMonth()];
  return `${day} ${month}`;
}

export function formatShortDate(dateKey: string, lang: Lang, numeralMode: NumeralMode): string {
  const d = parseLocalDateKey(dateKey);
  const day = formatDigits(d.getDate(), numeralMode);
  const month = TRANSLATIONS[lang].months[d.getMonth()];
  return `${day} ${month}`;
}

export function formatTime(iso: string, numeralMode: NumeralMode): string {
  const d = new Date(iso);
  const hours24 = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return formatDigits(`${hours12}:${minutes} ${ampm}`, numeralMode);
}

export function getGreeting(lang: Lang): string {
  const h = new Date().getHours();
  const t = TRANSLATIONS[lang];
  if (h >= 5 && h < 12) return t.greetingMorning;
  if (h >= 12 && h < 17) return t.greetingAfternoon;
  if (h >= 17 && h < 21) return t.greetingEvening;
  return t.greetingNight;
}
