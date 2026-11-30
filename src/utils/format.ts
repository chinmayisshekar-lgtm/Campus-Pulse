import type { CategoryKey, Expense } from '../types/campusPulse';
import { CATEGORY_META } from '../data/defaults';

export function formatRupee(val: number): string {
  return Math.round(Number(val) || 0).toLocaleString('en-IN');
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function getCategoryMeta(key: CategoryKey) {
  return CATEGORY_META.find((c) => c.key === key) ?? CATEGORY_META[0];
}

export function exportExpensesToCsv(expenses: Expense[]) {
  const headers = ['Date', 'Title', 'Category', 'Payment Method', 'Total Bill (INR)', 'Split Ways', 'Your Share (INR)', 'Note'];
  const rows = expenses.map((e) => {
    const cat = getCategoryMeta(e.category).shortLabel;
    const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
    return [
      e.date,
      escape(e.title),
      escape(cat),
      e.paymentMethod,
      String(e.totalBill),
      String(e.splitCount),
      String(e.amount),
      escape(e.note || ''),
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `campuspulse-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
