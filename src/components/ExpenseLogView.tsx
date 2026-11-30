import { useMemo, useState } from 'react';
import { CATEGORY_META } from '../data/defaults';
import type { BudgetConfig, CategoryKey, Expense, PaymentMethod } from '../types/campusPulse';
import {
  exportExpensesToCsv,
  formatRupee,
  formatShortDate,
  getCategoryMeta,
} from '../utils/format';

interface ExpenseLogViewProps {
  budget: BudgetConfig;
  expenses: Expense[];
  onOpenLogExpense: (category?: CategoryKey) => void;
  onDeleteExpense: (id: string) => void;
}

export function ExpenseLogView({
  budget,
  expenses,
  onOpenLogExpense,
  onDeleteExpense,
}: ExpenseLogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | 'all'>('all');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'highest'>('newest');

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((e) => {
        if (selectedCategory !== 'all' && e.category !== selectedCategory) return false;
        if (selectedMethod !== 'all' && e.paymentMethod !== selectedMethod) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = e.title.toLowerCase().includes(q);
          const matchNote = (e.note || '').toLowerCase().includes(q);
          const matchCat = getCategoryMeta(e.category).shortLabel.toLowerCase().includes(q);
          if (!matchTitle && !matchNote && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'highest') return b.amount - a.amount;
        return a.date < b.date ? 1 : -1;
      });
  }, [expenses, searchQuery, selectedCategory, selectedMethod, sortBy]);

  const totalSpent = expenses.reduce((acc, e) => acc + e.amount, 0);
  const avgSpend = expenses.length > 0 ? Math.round(totalSpent / expenses.length) : 0;
  const splitSaved = expenses.reduce((acc, e) => acc + Math.max(0, e.totalBill - e.amount), 0);

  const categoryTotals = useMemo(() => {
    const map: Record<CategoryKey, number> = {
      food: 0,
      weekends: 0,
      transport: 0,
      clothing: 0,
      birthday: 0,
      stationery: 0,
    };
    for (const e of expenses) {
      map[e.category] = (map[e.category] || 0) + e.amount;
    }
    return map;
  }, [expenses]);

  const topCategory = useMemo(() => {
    let best = CATEGORY_META[0];
    let bestVal = -1;
    for (const cat of CATEGORY_META) {
      if (categoryTotals[cat.key] > bestVal) {
        bestVal = categoryTotals[cat.key];
        best = cat;
      }
    }
    return { meta: best, amount: Math.max(0, bestVal) };
  }, [categoryTotals]);

  return (
    <div className="max-w-7xl mx-auto w-full px-gutter lg:px-gutter-desktop py-space-md lg:py-space-xl space-y-space-lg">
      {/* Header & Top Metrics */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm space-y-space-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
          <div>
            <p className="font-label-md text-secondary uppercase tracking-wider">
              Campus Ledger &amp; Analytics
            </p>
            <h1 className="font-headline-lg text-on-surface mt-1">Expense Log &amp; Insights</h1>
          </div>
          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              onClick={() => exportExpensesToCsv(filteredExpenses)}
              disabled={filteredExpenses.length === 0}
              className="px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-lg transition-colors flex items-center gap-2 whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLogExpense()}
              className="px-space-md py-2.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg shadow-sm transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Log Expense</span>
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
          <div className="p-space-md rounded-xl bg-surface-container-low space-y-1">
            <span className="font-label-md text-on-surface-variant">Total Outflow</span>
            <p className="font-currency-display text-2xl text-on-surface tabular-nums">
              ₹{formatRupee(totalSpent)}
            </p>
            <p className="font-body-sm text-on-surface-variant tabular-nums">
              Across {expenses.length} logged transactions
            </p>
          </div>

          <div className="p-space-md rounded-xl bg-surface-container-low space-y-1">
            <span className="font-label-md text-on-surface-variant">Top Spend Bucket</span>
            <p className="font-headline-md text-primary truncate">{topCategory.meta.shortLabel}</p>
            <p className="font-body-sm text-on-surface-variant tabular-nums">
              ₹{formatRupee(topCategory.amount)} spent so far
            </p>
          </div>

          <div className="p-space-md rounded-xl bg-surface-container-low space-y-1">
            <span className="font-label-md text-on-surface-variant">Avg. Ticket Size</span>
            <p className="font-currency-display text-2xl text-on-surface tabular-nums">
              ₹{formatRupee(avgSpend)}
            </p>
            <p className="font-body-sm text-on-surface-variant">Per personal share entry</p>
          </div>

          <div className="p-space-md rounded-xl bg-secondary-container/40 text-on-secondary-fixed space-y-1">
            <span className="font-label-md">Roomie Split Recovery</span>
            <p className="font-currency-display text-2xl tabular-nums">
              ₹{formatRupee(splitSaved)}
            </p>
            <p className="font-body-sm">Saved via shared UPI splits</p>
          </div>
        </div>
      </div>

      {/* Budget vs Actuals Comparison */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm space-y-space-md">
        <div>
          <p className="font-label-md text-secondary uppercase tracking-wider">Variance Check</p>
          <h2 className="font-headline-md text-on-surface">Allocated vs Actual Spend</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {CATEGORY_META.map((cat) => {
            const actual = categoryTotals[cat.key] || 0;
            const target = budget.categories[cat.key];
            const ratio = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : 0;
            const over = actual > target;

            return (
              <div key={cat.key} className="p-3.5 rounded-xl bg-surface-container-low space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-lg text-on-surface">{cat.shortLabel}</span>
                  <span
                    className={`font-label-md tabular-nums ${
                      over ? 'text-error' : 'text-on-surface-variant'
                    }`}
                  >
                    ₹{formatRupee(actual)} / ₹{formatRupee(target)}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      over ? 'bg-error' : cat.barColorClass
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar + Transaction Table */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm space-y-space-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-sm">
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search merchant, note, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface placeholder:text-outline font-body-md rounded-lg pl-10 pr-4 py-2 outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as CategoryKey | 'all')}
              className="bg-surface-container-low text-on-surface font-label-md rounded-lg px-3 py-2 outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {CATEGORY_META.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.shortLabel}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by payment mode"
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value as PaymentMethod | 'all')}
              className="bg-surface-container-low text-on-surface font-label-md rounded-lg px-3 py-2 outline-none cursor-pointer"
            >
              <option value="all">All Payment Modes</option>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Metro Card">Metro Card</option>
              <option value="Debit Card">Debit Card</option>
            </select>

            <select
              aria-label="Sort expenses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'highest')}
              className="bg-surface-container-low text-on-surface font-label-md rounded-lg px-3 py-2 outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="highest">Highest Amount</option>
            </select>
          </div>
        </div>

        {/* Table / Empty State */}
        {filteredExpenses.length === 0 ? (
          <div className="p-8 rounded-xl bg-surface-container-low text-center space-y-2">
            <p className="font-headline-sm text-on-surface">No matching expenses found</p>
            <p className="font-body-sm text-on-surface-variant">
              Try clearing your search filters or log a new campus transaction.
            </p>
            <div className="pt-2 flex items-center justify-center gap-2">
              {(searchQuery || selectedCategory !== 'all' || selectedMethod !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedMethod('all');
                  }}
                  className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-label-md shadow-sm cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenLogExpense()}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md cursor-pointer"
              >
                Log Expense
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-surface-container-high text-label-md text-on-surface-variant">
                  <th className="py-3 px-2 font-semibold">Date</th>
                  <th className="py-3 px-2 font-semibold">Merchant / Note</th>
                  <th className="py-3 px-2 font-semibold">Category</th>
                  <th className="py-3 px-2 font-semibold">Mode</th>
                  <th className="py-3 px-2 font-semibold text-right">Your Share</th>
                  <th className="py-3 px-2 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/70">
                {filteredExpenses.map((expense) => {
                  const meta = getCategoryMeta(expense.category);
                  return (
                    <tr
                      key={expense.id}
                      className="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td className="py-3 px-2 text-body-sm text-on-surface-variant whitespace-nowrap tabular-nums">
                        {formatShortDate(expense.date)}
                      </td>
                      <td className="py-3 px-2 min-w-[220px]">
                        <p className="font-label-lg text-on-surface">{expense.title}</p>
                        {(expense.note || expense.splitCount > 1) && (
                          <p className="font-body-sm text-on-surface-variant">
                            {expense.splitCount > 1
                              ? `Split 1/${expense.splitCount} of ₹${formatRupee(expense.totalBill)}`
                              : ''}
                            {expense.splitCount > 1 && expense.note ? ' · ' : ''}
                            {expense.note || ''}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-label-md text-on-surface">
                          <span className="material-symbols-outlined text-[16px] text-primary">
                            {meta.icon}
                          </span>
                          <span>{meta.shortLabel}</span>
                        </span>
                      </td>
                      <td className="py-3 px-2 text-body-sm text-on-surface-variant whitespace-nowrap">
                        {expense.paymentMethod}
                      </td>
                      <td className="py-3 px-2 text-right font-currency-display text-base text-on-surface whitespace-nowrap tabular-nums">
                        ₹{formatRupee(expense.amount)}
                      </td>
                      <td className="py-3 px-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          aria-label={`Delete ${expense.title}`}
                          onClick={() => onDeleteExpense(expense.id)}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
