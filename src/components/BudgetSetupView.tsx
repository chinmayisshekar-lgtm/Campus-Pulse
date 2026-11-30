import { useRef, useState } from 'react';
import { CATEGORY_META, getScaledPreset } from '../data/defaults';
import type { BudgetConfig, CategoryKey, LivingMode, UserProfile } from '../types/campusPulse';
import { formatRupee } from '../utils/format';

interface BudgetSetupViewProps {
  user: UserProfile;
  budget: BudgetConfig;
  onSaveBudget: (nextBudget: BudgetConfig) => void;
  onBack: () => void;
}

export function BudgetSetupView({
  user,
  budget,
  onSaveBudget,
  onBack,
}: BudgetSetupViewProps) {
  const [draft, setDraft] = useState<BudgetConfig>(() => ({
    ...budget,
    categories: { ...budget.categories },
  }));
  const [showSavedToast, setShowSavedToast] = useState(false);

  const step1Ref = useRef<HTMLDivElement>(null);
  const allowanceInputRef = useRef<HTMLInputElement>(null);
  const step3Ref = useRef<HTMLDivElement>(null);

  const totalAssigned = Object.values(draft.categories).reduce((acc, curr) => acc + curr, 0);
  const remaining = draft.totalAllowance - totalAssigned;
  const assignedPercent =
    draft.totalAllowance > 0 ? Math.round((totalAssigned / draft.totalAllowance) * 100) : 0;

  const isOverBudget = remaining < 0;

  const handleModeChange = (mode: LivingMode) => {
    const presetKey = mode === 'hosteler' ? 'hostel' : 'dayscholar';
    setDraft((prev) => ({
      ...prev,
      mode,
      categories: getScaledPreset(presetKey, prev.totalAllowance),
    }));
  };

  const handleAllowanceChange = (rawValue: string) => {
    const parsed = parseInt(rawValue, 10);
    const nextAllowance = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    setDraft((prev) => ({
      ...prev,
      totalAllowance: nextAllowance,
    }));
  };

  const handleQuickAllowance = (val: number) => {
    setDraft((prev) => ({
      ...prev,
      totalAllowance: val,
      categories: getScaledPreset(prev.mode === 'hosteler' ? 'hostel' : 'dayscholar', val),
    }));
  };

  const handleSliderMove = (category: CategoryKey, val: string) => {
    const numeric = parseInt(val, 10) || 0;
    setDraft((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [category]: numeric,
      },
    }));
  };

  const handleAdjustCategory = (category: CategoryKey, delta: number) => {
    setDraft((prev) => {
      const current = prev.categories[category] || 0;
      const updated = Math.max(0, current + delta);
      return {
        ...prev,
        categories: {
          ...prev.categories,
          [category]: updated,
        },
      };
    });
  };

  const handleApplyPreset = (preset: 'hostel' | 'balanced' | 'reset') => {
    setDraft((prev) => ({
      ...prev,
      categories: getScaledPreset(preset, prev.totalAllowance),
    }));
  };

  const handleAutoBalance = () => {
    if (remaining === 0) return;
    setDraft((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        food: Math.max(0, prev.categories.food + remaining),
      },
    }));
  };

  const handleSaveAndProceed = () => {
    if (isOverBudget) return;
    const finalized: BudgetConfig = {
      ...draft,
      isCalibrated: true,
    };
    setShowSavedToast(true);
    setTimeout(() => {
      onSaveBudget(finalized);
    }, 900);
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-gutter lg:px-gutter-desktop py-space-md lg:py-space-xl space-y-space-xl">
      {/* Top Stepper / Progress Rail */}
      <div className="w-full bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md mb-space-md">
          <div>
            <span className="font-label-md text-secondary uppercase tracking-wider inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px]">tune</span>
              <span>Profile Calibration</span>
            </span>
            <h1 className="font-headline-lg text-on-surface mt-1">
              Configure Your Student Financial Engine
            </h1>
          </div>
          <div className="flex items-center gap-space-sm bg-surface-container-low px-space-md py-1.5 rounded-lg whitespace-nowrap">
            <span className="material-symbols-outlined text-primary text-base">bolt</span>
            <span className="font-label-md text-on-surface">
              {isOverBudget ? 'Step 3 of 3 · Rebalance Overrun' : 'Step 3 of 3 · Ready to Activate'}
            </span>
          </div>
        </div>

        {/* Linear Track Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm pt-space-xs">
          <button
            type="button"
            onClick={() => step1Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            className="flex items-center gap-3 p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-all text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-label-md shrink-0">
              <span className="material-symbols-outlined text-sm font-bold">check</span>
            </div>
            <div className="min-w-0">
              <p className="font-label-md text-secondary font-semibold">Step 1: Campus Identity</p>
              <p className="font-body-sm text-on-surface truncate">
                {draft.mode === 'hosteler' ? 'Hosteler Mode active' : 'Day Scholar Mode active'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => allowanceInputRef.current?.focus()}
            className="flex items-center gap-3 p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-all text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-label-md shrink-0">
              <span className="material-symbols-outlined text-sm font-bold">check</span>
            </div>
            <div className="min-w-0">
              <p className="font-label-md text-secondary font-semibold">
                Step 2: Allowance Baseline
              </p>
              <p className="font-body-sm text-on-surface truncate tabular-nums">
                ₹{formatRupee(draft.totalAllowance)} / month declared
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => step3Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="flex items-center gap-3 p-space-sm rounded-lg bg-primary text-on-primary shadow-sm transition-all text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest text-primary flex items-center justify-center font-label-md shrink-0">
              3
            </div>
            <div className="min-w-0">
              <p className="font-label-md text-on-primary font-semibold">
                Step 3: 6-Core Allocation
              </p>
              <p className="font-body-sm text-primary-fixed truncate tabular-nums">
                {remaining === 0
                  ? '100% Balanced with ₹0 left'
                  : remaining > 0
                  ? `${assignedPercent}% Allocated · ₹${formatRupee(remaining)} left`
                  : `Over-budget by ₹${formatRupee(Math.abs(remaining))}`}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Main Setup Stage Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left Column: Living Mode Selection & Allowance Settings */}
        <div className="lg:col-span-4 space-y-space-lg">
          {/* Step 1: Residence Card Select */}
          <div
            ref={step1Ref}
            className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-label-md text-on-surface-variant uppercase tracking-wider">
                  Step 01
                </p>
                <h2 className="font-headline-sm text-on-surface">Living Reality</h2>
              </div>
              <span className="material-symbols-outlined text-primary text-2xl">home_pin</span>
            </div>
            <p className="font-body-sm text-on-surface-variant">
              Your category weights adapt automatically based on where your bed is.
            </p>
            <div className="space-y-space-sm">
              {/* Day Scholar Option */}
              <button
                type="button"
                onClick={() => handleModeChange('dayscholar')}
                className={`w-full text-left p-space-md rounded-xl transition-all flex items-start gap-3 cursor-pointer ${
                  draft.mode === 'dayscholar'
                    ? 'bg-surface-container-high shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container'
                }`}
              >
                <div
                  className={`p-2 rounded-lg mt-0.5 ${
                    draft.mode === 'dayscholar'
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container-highest text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">directions_bus</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-headline-sm text-sm font-semibold text-on-surface">
                      Day Scholar
                    </span>
                    {draft.mode === 'dayscholar' ? (
                      <span className="material-symbols-outlined text-secondary text-xl">
                        check_circle
                      </span>
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full bg-surface-container-highest" />
                    )}
                  </div>
                  <p className="font-body-sm text-on-surface-variant mt-1">
                    Commuter heavy, home meals, high metro/fuel &amp; external chai points.
                  </p>
                </div>
              </button>

              {/* Hosteler Option */}
              <button
                type="button"
                onClick={() => handleModeChange('hosteler')}
                className={`w-full text-left p-space-md rounded-xl transition-all flex items-start gap-3 cursor-pointer ${
                  draft.mode === 'hosteler'
                    ? 'bg-surface-container-high shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container'
                }`}
              >
                <div
                  className={`p-2 rounded-lg mt-0.5 ${
                    draft.mode === 'hosteler'
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container-highest text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">apartment</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-headline-sm text-sm font-semibold text-on-surface">
                        Hosteler
                      </span>
                      {draft.mode === 'hosteler' && (
                        <span className="text-[11px] font-label-md text-secondary font-bold">
                          Active
                        </span>
                      )}
                    </div>
                    {draft.mode === 'hosteler' ? (
                      <span className="material-symbols-outlined text-secondary text-xl">
                        check_circle
                      </span>
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full bg-surface-container-highest" />
                    )}
                  </div>
                  <p className="font-body-sm text-on-surface-variant mt-1">
                    Night canteen bills, mess top-ups, weekend laundry &amp; group treats.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Allowance Setter */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-label-md text-on-surface-variant uppercase tracking-wider">
                  Step 02
                </p>
                <h2 className="font-headline-sm text-on-surface">Pocket Money Pool</h2>
              </div>
              <span className="material-symbols-outlined text-primary text-2xl">
                account_balance_wallet
              </span>
            </div>
            <p className="font-body-sm text-on-surface-variant">
              Monthly incoming inflow from guardians, stipends, or freelance gigs.
            </p>
            <div className="bg-surface-container-low p-space-md rounded-xl space-y-2">
              <label
                className="font-label-md text-on-surface-variant"
                htmlFor="total-allowance-input"
              >
                Target Net Inflow
              </label>
              <div className="flex items-center gap-2 bg-surface-container-lowest px-space-md py-2 rounded-lg shadow-sm">
                <span className="font-currency-display text-2xl text-on-surface-variant">₹</span>
                <input
                  ref={allowanceInputRef}
                  id="total-allowance-input"
                  type="number"
                  min={0}
                  step={500}
                  value={draft.totalAllowance}
                  onChange={(e) => handleAllowanceChange(e.target.value)}
                  className="w-full font-currency-display text-2xl bg-transparent text-on-surface focus:outline-none tabular-nums"
                />
                <span className="font-label-md text-on-surface-variant">/mo</span>
              </div>
            </div>

            {/* Quick Increment Buttons */}
            <div className="flex items-center gap-2">
              {[8000, 12000, 16000].map((presetAmt) => {
                const isSelected = draft.totalAllowance === presetAmt;
                return (
                  <button
                    key={presetAmt}
                    type="button"
                    onClick={() => handleQuickAllowance(presetAmt)}
                    className={`flex-1 py-1.5 rounded-lg font-label-md transition-colors tabular-nums cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-primary-fixed text-on-primary-fixed-variant hover:bg-primary-fixed-dim font-bold'
                        : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    ₹{formatRupee(presetAmt)}
                  </button>
                );
              })}
            </div>

            {/* Live Balance Status Badge */}
            <div
              className={`p-space-md rounded-xl transition-all flex items-start gap-2.5 ${
                remaining === 0
                  ? 'bg-secondary-container/50 text-on-secondary-container'
                  : remaining > 0
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-xl shrink-0 mt-0.5">
                {remaining === 0 ? 'verified' : remaining > 0 ? 'info' : 'error'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-label-md font-bold">
                  {remaining === 0
                    ? `Balanced & Safe (${assignedPercent}%)`
                    : remaining > 0
                    ? `Unassigned Pool (${assignedPercent}% Allocated)`
                    : `Over-Allocated (${assignedPercent}%)`}
                </p>
                <p className="font-body-sm tabular-nums mt-0.5">
                  Allocated ₹{formatRupee(totalAssigned)} of ₹{formatRupee(draft.totalAllowance)}{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-semibold">
                    {remaining === 0
                      ? '₹0 Balanced Perfectly!'
                      : remaining > 0
                      ? `₹${formatRupee(remaining)} Unallocated`
                      : `Over-budget by ₹${formatRupee(Math.abs(remaining))}`}
                  </span>
                </p>
                {remaining !== 0 && (
                  <button
                    type="button"
                    onClick={handleAutoBalance}
                    className="mt-2 text-label-md underline font-semibold cursor-pointer"
                  >
                    Auto-balance remainder in Food
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Campus Wisdom Micro-card */}
          <div className="bg-surface-container-high p-space-md rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">savings</span>
            </div>
            <div>
              <p className="font-label-md text-on-surface font-semibold">Roomie UPI Split Rule</p>
              <p className="font-body-sm text-on-surface-variant">
                Allocating Birthday fund prevents end-of-month panic treats.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Step 3 - Interactive 6-Category Smart Allocation */}
        <div ref={step3Ref} className="lg:col-span-8 space-y-space-lg">
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-lg">
            {/* Section Heading + Smart Helpers */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md pb-space-sm">
              <div>
                <p className="font-label-md text-secondary uppercase tracking-wider">
                  Step 03 · Granular Control
                </p>
                <h2 className="font-headline-lg text-on-surface">6 Core Student Allocations</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyPreset('hostel')}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm text-secondary">
                    auto_fix_high
                  </span>
                  <span>Hostel Preset</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('balanced')}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm text-primary">pie_chart</span>
                  <span>60/20/20 Rule</span>
                </button>
                <button
                  type="button"
                  title="Equal split reset"
                  onClick={() => handleApplyPreset('reset')}
                  className="px-2.5 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant font-label-md transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">restart_alt</span>
                </button>
              </div>
            </div>

            {/* Dynamic Visual Allocation Bar */}
            <div className="space-y-space-xs p-space-md bg-surface-container-low rounded-xl">
              <div className="flex justify-between items-center font-label-md text-on-surface-variant">
                <span>Category Portfolio Spread</span>
                <span className="tabular-nums">
                  {assignedPercent}% of ₹{formatRupee(draft.totalAllowance)} Assigned
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container-highest overflow-hidden flex shadow-inner">
                {CATEGORY_META.map((cat) => {
                  const val = draft.categories[cat.key];
                  const denom = Math.max(draft.totalAllowance, totalAssigned, 1);
                  const widthPct = (val / denom) * 100;
                  return (
                    <div
                      key={cat.key}
                      title={`${cat.shortLabel}: ₹${formatRupee(val)}`}
                      className={`h-full ${cat.barColorClass} transition-all duration-300`}
                      style={{ width: `${widthPct}%` }}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-body-sm text-on-surface-variant">
                {CATEGORY_META.map((cat) => (
                  <span key={cat.key} className="inline-flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${cat.barColorClass}`} />
                    <span>{cat.shortLabel}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* The 6 Category Rows */}
            <div className="space-y-space-md">
              {CATEGORY_META.map((cat) => {
                const value = draft.categories[cat.key];
                const pct =
                  draft.totalAllowance > 0
                    ? ((value / draft.totalAllowance) * 100).toFixed(1)
                    : '0.0';
                const dynamicMax = Math.max(cat.max, draft.totalAllowance);

                return (
                  <div
                    key={cat.key}
                    className="p-space-md bg-surface-container-low rounded-xl space-y-space-sm hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl ${cat.iconBgClass} flex items-center justify-center shrink-0`}
                        >
                          <span className="material-symbols-outlined text-xl">{cat.icon}</span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-headline-sm text-sm font-semibold text-on-surface">
                              {cat.title}
                            </h3>
                            {cat.badgeText && (
                              <span className="text-[11px] font-label-md text-tertiary font-bold">
                                · {cat.badgeText}
                              </span>
                            )}
                          </div>
                          <p className="font-body-sm text-on-surface-variant">{cat.description}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`font-currency-display text-lg ${cat.amountTextClass} tabular-nums`}
                        >
                          ₹{formatRupee(value)}
                        </span>
                        <span className="font-label-md text-xs text-on-surface-variant block tabular-nums">
                          {pct}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={`Decrease ${cat.shortLabel} by ₹250`}
                        onClick={() => handleAdjustCategory(cat.key, -250)}
                        className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-bold flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={cat.min > draft.totalAllowance ? 0 : cat.min}
                        max={dynamicMax}
                        step={250}
                        value={value}
                        onChange={(e) => handleSliderMove(cat.key, e.target.value)}
                        aria-label={`${cat.shortLabel} allocation slider`}
                        className={`w-full cp-slider ${cat.sliderAccentClass}`}
                      />
                      <button
                        type="button"
                        aria-label={`Increase ${cat.shortLabel} by ₹250`}
                        onClick={() => handleAdjustCategory(cat.key, 250)}
                        className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-bold flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Action Deck */}
            <div className="pt-space-md flex flex-col sm:flex-row items-center justify-between gap-space-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">security</span>
                <p className="font-body-sm text-on-surface-variant">
                  All balances editable on the 1st of every month.
                </p>
              </div>
              <div className="flex items-center gap-space-sm w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onBack}
                  className="flex-1 sm:flex-none px-space-md py-3 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-label-lg transition-colors text-center whitespace-nowrap cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={isOverBudget}
                  onClick={handleSaveAndProceed}
                  className={`flex-1 sm:flex-none px-space-xl py-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg transition-all shadow-[0_4px_14px_rgba(79,70,229,0.35)] flex items-center justify-center gap-2 whitespace-nowrap ${
                    isOverBudget ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <span>Save &amp; Continue to Dashboard</span>
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

          {/* Real-time Verification Feedback Banner */}
          {showSavedToast && (
            <div
              role="status"
              className="p-space-md bg-secondary-container text-on-secondary-container rounded-xl shadow-lg flex items-center justify-between transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-2xl text-secondary">
                  check_circle
                </span>
                <div>
                  <p className="font-headline-sm text-sm font-semibold">
                    Budget Initialized Successfully!
                  </p>
                  <p className="font-body-sm text-on-secondary-container">
                    Redirecting to {user.name}&apos;s {user.hostelOrRoute} Live Dashboard...
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close notification"
                onClick={() => setShowSavedToast(false)}
                className="p-1 rounded hover:bg-secondary/10 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
