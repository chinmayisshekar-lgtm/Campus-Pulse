export type LivingMode = 'hosteler' | 'dayscholar';

export type CategoryKey =
  | 'food'
  | 'weekends'
  | 'transport'
  | 'clothing'
  | 'birthday'
  | 'stationery';

export type PaymentMethod = 'UPI' | 'Cash' | 'Metro Card' | 'Debit Card';

export type AppView = 'dashboard' | 'monthly-budget-setup' | 'expense-log-insights';

export interface UserProfile {
  name: string;
  emailOrRollId: string;
  campusId: string;
  campusLabel: string;
  hostelOrRoute: string;
}

export type CategoryAllocations = Record<CategoryKey, number>;

export interface BudgetConfig {
  mode: LivingMode;
  totalAllowance: number;
  categories: CategoryAllocations;
  isCalibrated: boolean;
}

export interface Expense {
  id: string;
  title: string;
  category: CategoryKey;
  totalBill: number;
  splitCount: number; // 1 = solo, 2+ = split with roommates
  amount: number; // user's personal share
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface CategoryMeta {
  key: CategoryKey;
  title: string;
  shortLabel: string;
  description: string;
  icon: string;
  barColorClass: string;
  iconBgClass: string;
  amountTextClass: string;
  sliderAccentClass: string;
  badgeText?: string;
  min: number;
  max: number;
}
