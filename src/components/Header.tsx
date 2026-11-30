import { useEffect, useRef, useState } from 'react';
import { getModeBadgeLabel } from '../data/defaults';
import type { AppView, LivingMode, UserProfile } from '../types/campusPulse';
import { CampusPulseEmblem } from './BrandMark';

interface HeaderProps {
  user: UserProfile;
  livingMode: LivingMode;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenLogExpense: () => void;
  onSignOut: () => void;
  onResetDemo: () => void;
  pulseStatus: 'On Budget' | 'Watch Spend' | 'Over Budget';
}

export function Header({
  user,
  livingMode,
  activeView,
  onNavigate,
  onOpenLogExpense,
  onSignOut,
  onResetDemo,
  pulseStatus,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'monthly-budget-setup', label: 'Monthly Budget Setup' },
    { id: 'expense-log-insights', label: 'Expense Log & Insights' },
  ];

  const pulseStyles =
    pulseStatus === 'On Budget'
      ? 'bg-surface-container-low text-secondary'
      : pulseStatus === 'Watch Spend'
      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
      : 'bg-error-container text-on-error-container';

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-7xl mx-auto px-gutter lg:px-gutter-desktop flex items-center justify-between gap-space-md">
        {/* Brand + Mode Indicator */}
        <div className="flex items-center gap-space-lg shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-space-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <CampusPulseEmblem className="h-8 w-8 rounded-lg object-contain" />
            <span className="font-headline-sm text-primary tracking-tight">CampusPulse</span>
          </button>
          <span className="hidden xl:inline-flex items-center gap-1.5 text-label-md text-on-surface-variant whitespace-nowrap">
            <span aria-hidden="true">·</span>
            <span>{getModeBadgeLabel(livingMode, user.hostelOrRoute)}</span>
          </span>
        </div>

        {/* Center Segmented Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-space-xs p-1 bg-surface-container-low rounded-xl"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`px-space-md py-space-sm font-label-lg rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-space-md shrink-0">
          <div
            className={`hidden sm:flex items-center gap-1.5 px-space-sm py-1 rounded-lg font-label-md whitespace-nowrap ${pulseStyles}`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {pulseStatus === 'On Budget'
                ? 'ecg_heart'
                : pulseStatus === 'Watch Spend'
                ? 'warning'
                : 'error'}
            </span>
            <span>Pulse: {pulseStatus}</span>
          </div>

          <button
            type="button"
            onClick={onOpenLogExpense}
            className="flex items-center gap-space-xs bg-primary text-on-primary font-label-lg px-space-md py-2 rounded-lg hover:bg-primary-container transition-all active:scale-95 shadow-[0_2px_8px_rgba(79,70,229,0.25)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            <span className="hidden sm:inline">Log Expense</span>
          </button>

          {/* Profile Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <div className="text-right">
                <p className="font-label-md text-on-surface leading-tight whitespace-nowrap">
                  {user.name}
                </p>
                <p className="hidden lg:block font-body-sm text-on-surface-variant leading-tight whitespace-nowrap">
                  {user.campusLabel}
                </p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                expand_more
              </span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 p-2 z-50 space-y-1">
                <div className="px-3 py-2 border-b border-surface-container-high">
                  <p className="font-label-lg text-on-surface truncate">{user.name}</p>
                  <p className="font-body-sm text-on-surface-variant truncate">
                    {user.emailOrRollId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('monthly-budget-setup');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-body-md text-on-surface hover:bg-surface-container-low flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary">tune</span>
                  <span>Budget Calibration</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onResetDemo();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-body-md text-on-surface hover:bg-surface-container-low flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">
                    restart_alt
                  </span>
                  <span>Reset Sample Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-body-md text-error hover:bg-error-container/40 flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-t border-surface-container-high bg-surface-container-lowest px-gutter py-1.5 flex items-center gap-1 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex-1 px-3 py-1.5 rounded-lg font-label-md text-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-primary-container text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {item.id === 'monthly-budget-setup'
                ? 'Budget Setup'
                : item.id === 'expense-log-insights'
                ? 'Expenses'
                : 'Dashboard'}
            </button>
          );
        })}
      </div>
    </header>
  );
}
