import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORY_META } from '../data/defaults';
import type {
  AppView,
  BudgetConfig,
  CategoryKey,
  Expense,
  UserProfile,
} from '../types/campusPulse';
import { formatRupee, formatShortDate, getCategoryMeta } from '../utils/format';

interface DashboardViewProps {
  user: UserProfile;
  budget: BudgetConfig;
  expenses: Expense[];
  onNavigate: (view: AppView) => void;
  onOpenLogExpense: (category?: CategoryKey) => void;
}

const CATEGORY_CHART_COLORS: Record<CategoryKey, string> = {
  food: '#3525cd',
  weekends: '#006a61',
  transport: '#2fb8aa',
  clothing: '#7c74f0',
  birthday: '#f59e0b',
  stationery: '#64748b',
};

interface ChartPoint {
  label: string;
  food: number;
  weekends: number;
  transport: number;
  clothing: number;
  birthday: number;
  stationery: number;
  total: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    name?: string;
    value?: number;
    color?: string;
  }>;
  label?: string;
}

function TrendTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const nonZero = payload.filter((entry) => (entry.value ?? 0) > 0);
  const periodTotal = payload.reduce((acc, entry) => acc + (entry.value ?? 0), 0);

  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/50 p-3 min-w-[190px] space-y-2">
      <div className="flex items-center justify-between gap-4 border-b border-surface-container-high pb-1.5">
        <span className="font-label-md text-on-surface">{label}</span>
        <span className="font-currency-display text-sm text-primary tabular-nums">
          ₹{formatRupee(periodTotal)}
        </span>
      </div>
      {nonZero.length === 0 ? (
        <p className="font-body-sm text-on-surface-variant">No expenses recorded</p>
      ) : (
        <div className="space-y-1">
          {nonZero.map((entry) => (
            <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4 text-body-sm">
              <span className="flex items-center gap-1.5 text-on-surface-variant">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-label-md text-on-surface tabular-nums">
                ₹{formatRupee(entry.value ?? 0)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardView({
  user,
  budget,
  expenses,
  onNavigate,
  onOpenLogExpense,
}: DashboardViewProps) {
  const [timeframe, setTimeframe] = useState<'weekly' | 'daily'>('daily');
  const [stackMode, setStackMode] = useState<'stacked' | 'grouped'>('stacked');
  const [hiddenCategories, setHiddenCategories] = useState<Set<CategoryKey>>(new Set());

  const totalBudgeted = Object.values(budget.categories).reduce((acc, v) => acc + v, 0);
  const totalSpent = expenses.reduce((acc, e) => acc + e.amount, 0);
  const safeRemaining = Math.max(0, budget.totalAllowance - totalSpent);
  const overBudgetAmount = Math.max(0, totalSpent - budget.totalAllowance);
  const spentPercent =
    budget.totalAllowance > 0 ? Math.min(100, Math.round((totalSpent / budget.totalAllowance) * 100)) : 0;

  // Compute remaining days in current month (minimum 1)
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysRemaining = Math.max(1, daysInMonth - now.getDate() + 1);
  const dailySafeSpend = Math.round(safeRemaining / daysRemaining);

  // Roommate split savings
  const totalSplitSavings = expenses.reduce(
    (acc, e) => acc + Math.max(0, e.totalBill - e.amount),
    0
  );

  // Category spending map
  const spentByCat: Record<CategoryKey, number> = {
    food: 0,
    weekends: 0,
    transport: 0,
    clothing: 0,
    birthday: 0,
    stationery: 0,
  };
  for (const e of expenses) {
    spentByCat[e.category] = (spentByCat[e.category] || 0) + e.amount;
  }

  // Build Recharts time-series data across categories
  const chartData = useMemo<ChartPoint[]>(() => {
    if (expenses.length === 0) return [];

    if (timeframe === 'daily') {
      // Find the latest date across expenses so newly logged dates always appear
      const sortedDates = [...expenses].map((e) => e.date).sort();
      const latestIso = sortedDates[sortedDates.length - 1] || '2026-11-29';
      const [y, m, d] = latestIso.split('-').map(Number);
      const anchor = new Date(y, m - 1, d);

      const days: string[] = [];
      for (let offset = 6; offset >= 0; offset--) {
        const dt = new Date(anchor);
        dt.setDate(anchor.getDate() - offset);
        const yyyy = dt.getFullYear();
        const mm = String(dt.getMonth() + 1).padStart(2, '0');
        const dd = String(dt.getDate()).padStart(2, '0');
        days.push(`${yyyy}-${mm}-${dd}`);
      }

      return days.map((iso) => {
        const point: ChartPoint = {
          label: formatShortDate(iso),
          food: 0,
          weekends: 0,
          transport: 0,
          clothing: 0,
          birthday: 0,
          stationery: 0,
          total: 0,
        };
        for (const e of expenses) {
          if (e.date === iso) {
            point[e.category] += e.amount;
            point.total += e.amount;
          }
        }
        return point;
      });
    }

    // Weekly grouping within month buckets
    const buckets: { label: string; minDay: number; maxDay: number }[] = [
      { label: 'Week 1 (1–7)', minDay: 1, maxDay: 7 },
      { label: 'Week 2 (8–14)', minDay: 8, maxDay: 14 },
      { label: 'Week 3 (15–21)', minDay: 15, maxDay: 21 },
      { label: 'Week 4 (22–31)', minDay: 22, maxDay: 31 },
    ];

    return buckets.map((bucket) => {
      const point: ChartPoint = {
        label: bucket.label,
        food: 0,
        weekends: 0,
        transport: 0,
        clothing: 0,
        birthday: 0,
        stationery: 0,
        total: 0,
      };
      for (const e of expenses) {
        const day = Number(e.date.split('-')[2]) || 1;
        if (day >= bucket.minDay && day <= bucket.maxDay) {
          point[e.category] += e.amount;
          point.total += e.amount;
        }
      }
      return point;
    });
  }, [expenses, timeframe]);

  const toggleCategory = (key: CategoryKey) => {
    setHiddenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else if (next.size < CATEGORY_META.length - 1) {
        next.add(key);
      }
      return next;
    });
  };

  const recentExpenses = [...expenses]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto w-full px-gutter lg:px-gutter-desktop py-space-md lg:py-space-xl space-y-space-lg">
      {/* Top Hero Banner Card */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm space-y-space-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
          <div>
            <p className="font-label-md text-secondary uppercase tracking-wider">
              {user.campusLabel} ·{' '}
              {budget.mode === 'hosteler' ? `${user.hostelOrRoute} Hostel` : 'Day Scholar'}
            </p>
            <h1 className="font-headline-lg text-on-surface mt-1">
              {user.name}&apos;s Monthly Financial Pulse
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-space-sm">
            <button
              type="button"
              onClick={() => onNavigate('monthly-budget-setup')}
              className="px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">tune</span>
              <span>Recalibrate Budget</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLogExpense()}
              className="px-space-md py-2.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg shadow-[0_4px_12px_rgba(79,70,229,0.28)] transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Log Expense</span>
            </button>
          </div>
        </div>

        {/* 4-Column KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md pt-2">
          <div className="p-space-md rounded-xl bg-surface-container-low space-y-1">
            <span className="font-label-md text-on-surface-variant">Monthly Allowance Pool</span>
            <p className="font-currency-display text-2xl text-on-surface tabular-nums">
              ₹{formatRupee(budget.totalAllowance)}
            </p>
            <p className="font-body-sm text-on-surface-variant tabular-nums">
              ₹{formatRupee(totalBudgeted)} allocated across 6 buckets
            </p>
          </div>

          <div className="p-space-md rounded-xl bg-surface-container-low space-y-1">
            <span className="font-label-md text-on-surface-variant">Spent This Month</span>
            <p className="font-currency-display text-2xl text-primary tabular-nums">
              ₹{formatRupee(totalSpent)}
            </p>
            <p className="font-body-sm text-on-surface-variant tabular-nums">
              {spentPercent}% of monthly allowance used
            </p>
          </div>

          <div
            className={`p-space-md rounded-xl space-y-1 ${
              overBudgetAmount > 0
                ? 'bg-error-container text-on-error-container'
                : 'bg-secondary-container/45 text-on-secondary-fixed'
            }`}
          >
            <span className="font-label-md">
              {overBudgetAmount > 0 ? 'Over Monthly Limit' : 'Safe Balance Remaining'}
            </span>
            <p className="font-currency-display text-2xl tabular-nums">
              ₹{formatRupee(overBudgetAmount > 0 ? overBudgetAmount : safeRemaining)}
            </p>
            <p className="font-body-sm tabular-nums">
              {overBudgetAmount > 0
                ? 'Adjust categories or pause leisure spend'
                : `₹${formatRupee(dailySafeSpend)}/day safe runway (${daysRemaining}d left)`}
            </p>
          </div>

          <div className="p-space-md rounded-xl bg-tertiary-fixed/70 text-on-tertiary-fixed space-y-1">
            <span className="font-label-md">UPI Roomie Split Saved</span>
            <p className="font-currency-display text-2xl tabular-nums">
              ₹{formatRupee(totalSplitSavings)}
            </p>
            <p className="font-body-sm tabular-nums">
              Covered by friends across shared campus bills
            </p>
          </div>
        </div>
      </div>

      {/* Category Spending Trends Over Time (Recharts BarChart) */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm space-y-space-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
          <div>
            <p className="font-label-md text-secondary uppercase tracking-wider">
              Category Velocity Over Time
            </p>
            <h2 className="font-headline-md text-on-surface">
              Spending Trends Across Categories
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timeframe Toggle */}
            <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-lg">
              <button
                type="button"
                onClick={() => setTimeframe('daily')}
                className={`px-3 py-1.5 text-label-md rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  timeframe === 'daily'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Last 7 Days
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('weekly')}
                className={`px-3 py-1.5 text-label-md rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  timeframe === 'weekly'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Weekly Trend
              </button>
            </div>

            {/* Stack vs Grouped Toggle */}
            <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-lg">
              <button
                type="button"
                onClick={() => setStackMode('stacked')}
                className={`px-3 py-1.5 text-label-md rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stackMode === 'stacked'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Stacked
              </button>
              <button
                type="button"
                onClick={() => setStackMode('grouped')}
                className={`px-3 py-1.5 text-label-md rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stackMode === 'grouped'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Side-by-Side
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Category Filter Legend */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_META.map((cat) => {
            const isHidden = hiddenCategories.has(cat.key);
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => toggleCategory(cat.key)}
                aria-pressed={!isHidden}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-label-md transition-all cursor-pointer whitespace-nowrap ${
                  isHidden
                    ? 'bg-surface-container-low text-on-surface-variant opacity-50'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: CATEGORY_CHART_COLORS[cat.key] }}
                />
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {expenses.length === 0 ? (
          <div className="h-64 rounded-xl bg-surface-container-low flex flex-col items-center justify-center text-center p-6 space-y-2">
            <p className="font-label-lg text-on-surface">No spending trend data yet</p>
            <p className="font-body-sm text-on-surface-variant max-w-sm">
              Log your first expense to visualize category spending patterns across days and weeks.
            </p>
            <button
              type="button"
              onClick={() => onOpenLogExpense()}
              className="mt-1 px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md cursor-pointer"
            >
              Log First Expense
            </button>
          </div>
        ) : (
          <div className="w-full h-[300px] bg-surface-container-low/60 rounded-xl p-3 sm:p-4">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#dce9ff"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#464555', fontSize: 12, fontWeight: 500 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tick={{ fill: '#464555', fontSize: 12, fontWeight: 500 }}
                  tickFormatter={(value: number) => `₹${formatRupee(value)}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(79, 70, 229, 0.06)' }}
                  content={<TrendTooltip />}
                />
                {CATEGORY_META.filter((c) => !hiddenCategories.has(c.key)).map((cat, idx, visibleList) => {
                  const isTopInStack = stackMode === 'stacked' && idx === visibleList.length - 1;
                  const radius: [number, number, number, number] =
                    stackMode === 'grouped' || isTopInStack ? [6, 6, 0, 0] : [0, 0, 0, 0];

                  return (
                    <Bar
                      key={cat.key}
                      dataKey={cat.key}
                      name={cat.shortLabel}
                      stackId={stackMode === 'stacked' ? 'spend' : undefined}
                      fill={CATEGORY_CHART_COLORS[cat.key]}
                      radius={radius}
                      maxBarSize={stackMode === 'stacked' ? 44 : 18}
                    />
                  );
                })}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Main 12-Col Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left 7 cols: 6-Core Category Burn Cards */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm space-y-space-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-label-md text-secondary uppercase tracking-wider">
                Live Category Burn
              </p>
              <h2 className="font-headline-md text-on-surface">6 Core Student Buckets</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('monthly-budget-setup')}
              className="text-label-md text-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              Edit Limits →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            {CATEGORY_META.map((cat) => {
              const allocated = budget.categories[cat.key];
              const spent = spentByCat[cat.key] || 0;
              const pct = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : 0;
              const isOver = spent > allocated;
              const left = allocated - spent;

              return (
                <div
                  key={cat.key}
                  className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg ${cat.iconBgClass} flex items-center justify-center shrink-0`}
                      >
                        <span className="material-symbols-outlined text-[19px]">{cat.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-label-lg text-on-surface truncate">
                          {cat.shortLabel}
                        </h3>
                        <p className="font-body-sm text-on-surface-variant tabular-nums">
                          ₹{formatRupee(spent)} / ₹{formatRupee(allocated)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      title={`Log ${cat.shortLabel} expense`}
                      onClick={() => onOpenLogExpense(cat.key)}
                      className="w-7 h-7 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high text-primary flex items-center justify-center shadow-sm shrink-0 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOver ? 'bg-error' : cat.barColorClass
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-body-sm tabular-nums">
                      <span
                        className={isOver ? 'text-error font-semibold' : 'text-on-surface-variant'}
                      >
                        {isOver
                          ? `Over by ₹${formatRupee(Math.abs(left))}`
                          : `₹${formatRupee(left)} left`}
                      </span>
                      <span className="text-on-surface-variant font-medium">{pct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 cols: Recent Campus Transactions */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm space-y-space-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-label-md text-secondary uppercase tracking-wider">Recent Ledger</p>
              <h2 className="font-headline-md text-on-surface">Latest Transactions</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('expense-log-insights')}
              className="text-label-md text-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              View All →
            </button>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="p-6 rounded-xl bg-surface-container-low text-center space-y-2">
              <p className="font-label-lg text-on-surface">No expenses logged yet</p>
              <p className="font-body-sm text-on-surface-variant">
                Record your first canteen chai, metro recharge, or hostel bill.
              </p>
              <button
                type="button"
                onClick={() => onOpenLogExpense()}
                className="mt-1 px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md cursor-pointer"
              >
                Log First Expense
              </button>
            </div>
          ) : (
            <div className="divide-y divide-surface-container-high">
              {recentExpenses.map((item) => {
                const meta = getCategoryMeta(item.category);
                return (
                  <div
                    key={item.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg ${meta.iconBgClass} flex items-center justify-center shrink-0`}
                      >
                        <span className="material-symbols-outlined text-[18px]">{meta.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-label-lg text-on-surface truncate">{item.title}</p>
                        <p className="font-body-sm text-on-surface-variant truncate">
                          {meta.shortLabel} · {item.paymentMethod} · {formatShortDate(item.date)}
                          {item.splitCount > 1 ? ` · 1/${item.splitCount} split` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-currency-display text-base text-on-surface tabular-nums shrink-0">
                      -₹{formatRupee(item.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
