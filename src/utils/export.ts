import { CATEGORY_CODES, TAGS, TX_TYPES, WALLET_CODES } from '../types';
import type { Lang, Snapshot, Transaction } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { toLocalDateKey, toLocalMonthKey } from './format';

function csvEscape(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports transactions for a given month (or all if monthKey is omitted) as UTF-8 with BOM
 * so Bengali text renders cleanly in Microsoft Excel and Google Sheets.
 */
export function exportTransactionsCsv(
  transactions: Transaction[],
  lang: Lang,
  monthKey?: string
): void {
  const t = TRANSLATIONS[lang];
  const filtered = monthKey
    ? transactions.filter((tx) => toLocalMonthKey(tx.occurredAt) === monthKey)
    : transactions;

  const sorted = [...filtered].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));

  const headers = [
    'Date',
    'Time',
    'Type',
    'Amount (BDT)',
    'Category',
    'Tag',
    'Wallet',
    'To Wallet',
    'Source',
    'Note',
    'Auto Added',
  ];

  const rows = sorted.map((tx) => {
    const d = new Date(tx.occurredAt);
    const dateStr = toLocalDateKey(d);
    const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const catLabel = tx.categoryCode ? t.categories[tx.categoryCode] : '';
    const tagLabel = tx.tag ? t.tags[tx.tag] : '';
    const walletLabel = t.wallets[tx.walletCode];
    const toWalletLabel = tx.toWalletCode ? t.wallets[tx.toWalletCode] : '';
    const typeLabel = t.txTypes[tx.type];

    return [
      dateStr,
      timeStr,
      typeLabel,
      tx.amount,
      catLabel,
      tagLabel,
      walletLabel,
      toWalletLabel,
      tx.source ?? '',
      tx.note ?? '',
      tx.isAuto ? 'Yes' : 'No',
    ]
      .map(csvEscape)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const suffix = monthKey || 'all';
  triggerDownload(blob, `folio-${suffix}.csv`);
}

export interface BackupPayload {
  app: 'folio';
  version: 1;
  exportedAt: string;
  data: Snapshot;
}

export function exportJsonBackup(snapshot: Snapshot): void {
  const payload: BackupPayload = {
    app: 'folio',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: snapshot,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `folio-backup-${toLocalDateKey(new Date())}.json`);
}

export function validateBackupJson(rawText: string): Snapshot {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Invalid JSON');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup object');
  }

  const obj = parsed as Record<string, unknown>;
  const data = (obj.app === 'folio' && obj.data && typeof obj.data === 'object'
    ? obj.data
    : obj) as Record<string, unknown>;

  if (!Array.isArray(data.transactions) || !Array.isArray(data.wallets) || !Array.isArray(data.rules)) {
    throw new Error('Missing required collections');
  }

  // Validate transactions lightly while preserving canonical keys
  for (const item of data.transactions) {
    if (!item || typeof item !== 'object') throw new Error('Invalid transaction');
    const tx = item as Record<string, unknown>;
    if (!TX_TYPES.includes(tx.type as (typeof TX_TYPES)[number])) throw new Error('Invalid type');
    if (typeof tx.amount !== 'number' || tx.amount <= 0) throw new Error('Invalid amount');
    if (!WALLET_CODES.includes(tx.walletCode as (typeof WALLET_CODES)[number])) {
      throw new Error('Invalid wallet');
    }
    if (tx.categoryCode && !CATEGORY_CODES.includes(tx.categoryCode as (typeof CATEGORY_CODES)[number])) {
      throw new Error('Invalid category');
    }
    if (tx.tag && !TAGS.includes(tx.tag as (typeof TAGS)[number])) {
      throw new Error('Invalid tag');
    }
  }

  return data as unknown as Snapshot;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
