import { useEffect, useState } from 'react';
import { BudgetSetupView } from './components/BudgetSetupView';
import { DashboardView } from './components/DashboardView';
import { ExpenseLogView } from './components/ExpenseLogView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LogExpenseModal } from './components/LogExpenseModal';
import { LoginView } from './components/LoginView';
import {
  DEFAULT_BUDGET,
  DEFAULT_USER,
  INITIAL_EXPENSES,
} from './data/defaults';
import type {
  AppView,
  BudgetConfig,
  CategoryKey,
  Expense,
  UserProfile,
} from './types/campusPulse';

const STORAGE_KEY = 'campuspulse_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  remember: boolean;
  user: UserProfile;
  budget: BudgetConfig;
  expenses: Expense[];
  activeView: AppView;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && parsed.remember && parsed.isAuthenticated && parsed.user && parsed.budget) {
        return {
          isAuthenticated: true,
          remember: true,
          user: parsed.user,
          budget: parsed.budget,
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : INITIAL_EXPENSES,
          activeView: parsed.activeView || 'monthly-budget-setup',
        };
      }
    }
  } catch {
    // Fallback to clean state
  }

  return {
    isAuthenticated: false,
    remember: true,
    user: DEFAULT_USER,
    budget: DEFAULT_BUDGET,
    expenses: INITIAL_EXPENSES,
    activeView: 'monthly-budget-setup',
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [modalInitialCategory, setModalInitialCategory] = useState<CategoryKey>('food');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const handleAuthenticated = (
    profile: UserProfile,
    remember: boolean,
    isNewAccount: boolean
  ) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      remember,
      user: profile,
      activeView: isNewAccount || !prev.budget.isCalibrated ? 'monthly-budget-setup' : 'monthly-budget-setup',
    }));
  };

  const handleSignOut = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      remember: false,
    }));
  };

  const handleResetDemo = () => {
    setState({
      isAuthenticated: true,
      remember: true,
      user: DEFAULT_USER,
      budget: DEFAULT_BUDGET,
      expenses: INITIAL_EXPENSES,
      activeView: 'monthly-budget-setup',
    });
  };

  const handleSaveBudget = (nextBudget: BudgetConfig) => {
    setState((prev) => ({
      ...prev,
      budget: nextBudget,
      activeView: 'dashboard',
    }));
  };

  const handleOpenLogExpense = (category?: CategoryKey) => {
    setModalInitialCategory(category || 'food');
    setExpenseModalOpen(true);
  };

  const handleAddExpense = (newExpense: Omit<Expense, 'id'>) => {
    const entry: Expense = {
      ...newExpense,
      id: `exp-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      expenses: [entry, ...prev.expenses],
    }));
  };

  const handleDeleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  // Compute live Pulse status
  const totalSpent = state.expenses.reduce((acc, e) => acc + e.amount, 0);
  const spendRatio =
    state.budget.totalAllowance > 0 ? totalSpent / state.budget.totalAllowance : 0;
  const pulseStatus: 'On Budget' | 'Watch Spend' | 'Over Budget' =
    spendRatio > 1 ? 'Over Budget' : spendRatio > 0.85 ? 'Watch Spend' : 'On Budget';

  if (!state.isAuthenticated) {
    return <LoginView onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen flex flex-col justify-between">
      <Header
        user={state.user}
        livingMode={state.budget.mode}
        activeView={state.activeView}
        onNavigate={(view) => setState((prev) => ({ ...prev, activeView: view }))}
        onOpenLogExpense={() => handleOpenLogExpense()}
        onSignOut={handleSignOut}
        onResetDemo={handleResetDemo}
        pulseStatus={pulseStatus}
      />

      <main className="w-full pt-28 md:pt-20 bg-surface flex-1">
        {state.activeView === 'monthly-budget-setup' && (
          <BudgetSetupView
            user={state.user}
            budget={state.budget}
            onSaveBudget={handleSaveBudget}
            onBack={() =>
              setState((prev) => ({
                ...prev,
                activeView: 'dashboard',
              }))
            }
          />
        )}

        {state.activeView === 'dashboard' && (
          <DashboardView
            user={state.user}
            budget={state.budget}
            expenses={state.expenses}
            onNavigate={(view) => setState((prev) => ({ ...prev, activeView: view }))}
            onOpenLogExpense={handleOpenLogExpense}
          />
        )}

        {state.activeView === 'expense-log-insights' && (
          <ExpenseLogView
            budget={state.budget}
            expenses={state.expenses}
            onOpenLogExpense={handleOpenLogExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}
      </main>

      <Footer />

      <LogExpenseModal
        key={modalInitialCategory + (expenseModalOpen ? '-open' : '-closed')}
        isOpen={expenseModalOpen}
        initialCategory={modalInitialCategory}
        onClose={() => setExpenseModalOpen(false)}
        onAddExpense={handleAddExpense}
      />
    </div>
  );
}
