import type {
  BudgetConfig,
  CategoryAllocations,
  CategoryMeta,
  Expense,
  LivingMode,
  UserProfile,
} from '../types/campusPulse';

export const EMBLEM_IMAGE_PATH = '/src/assets/images/campuspulse_emblem_1796022287601.jpg';

export const CAMPUS_OPTIONS = [
  { value: 'iitd', label: 'Indian Institute of Technology Delhi (IITD)', short: 'IIT Delhi', hostel: 'Karakoram' },
  { value: 'iitb', label: 'IIT Bombay', short: 'IIT Bombay', hostel: 'Hostel 4' },
  { value: 'bits', label: 'BITS Pilani (Pilani, Goa, Hyd)', short: 'BITS Pilani', hostel: 'Vyas Bhawan' },
  { value: 'du', label: 'Delhi University (DU)', short: 'Delhi Univ', hostel: 'North Campus' },
  { value: 'nitk', label: 'NIT Surathkal / Trichy', short: 'NITK', hostel: 'Mega Tower' },
  { value: 'other', label: 'Other Autonomous / State University', short: 'Campus Hub', hostel: 'Main Block' },
];

export const CATEGORY_META: CategoryMeta[] = [
  {
    key: 'food',
    title: '3. Food & Night Canteen',
    shortLabel: 'Food',
    description: 'Mess extras, midnight Maggi, coffee, Swiggy/Zomato drops',
    icon: 'restaurant',
    barColorClass: 'bg-primary',
    iconBgClass: 'bg-primary text-on-primary',
    amountTextClass: 'text-primary',
    sliderAccentClass: 'accent-primary',
    min: 500,
    max: 10000,
  },
  {
    key: 'weekends',
    title: '5. Weekends & Chill',
    shortLabel: 'Weekends',
    description: 'Cinema tickets, campus day-trips, arcade, casual hangout splits',
    icon: 'movie',
    barColorClass: 'bg-secondary',
    iconBgClass: 'bg-secondary text-on-secondary',
    amountTextClass: 'text-secondary',
    sliderAccentClass: 'accent-secondary',
    min: 0,
    max: 8000,
  },
  {
    key: 'transport',
    title: '1. Transportation',
    shortLabel: 'Transit',
    description: 'Metro SmartCard, Rapido/Auto pool, weekend railway/bus trips',
    icon: 'commute',
    barColorClass: 'bg-secondary-container',
    iconBgClass: 'bg-secondary-container text-on-secondary-container',
    amountTextClass: 'text-on-secondary-container',
    sliderAccentClass: 'accent-secondary',
    min: 0,
    max: 7000,
  },
  {
    key: 'clothing',
    title: '2. Clothing & Campus Fest Wear',
    shortLabel: 'Clothing',
    description: 'Seasonal wardrobe thrift, department t-shirts, festive formals',
    icon: 'apparel',
    barColorClass: 'bg-primary-fixed-dim',
    iconBgClass: 'bg-primary-fixed text-on-primary-fixed',
    amountTextClass: 'text-primary',
    sliderAccentClass: 'accent-primary',
    min: 0,
    max: 6000,
  },
  {
    key: 'birthday',
    title: '6. Birthday Treats & Giving',
    shortLabel: 'Birthday Fund',
    description: 'Hostel birthday bash splits, gifts for friends, cake surprises',
    icon: 'cake',
    barColorClass: 'bg-tertiary-fixed-dim',
    iconBgClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
    amountTextClass: 'text-tertiary',
    sliderAccentClass: 'accent-tertiary',
    badgeText: 'SMART BUFFER',
    min: 0,
    max: 5000,
  },
  {
    key: 'stationery',
    title: '4. Stationery & Academic Tools',
    shortLabel: 'Stationery',
    description: 'Photocopy shop runs, lab record binding, pens, architecture sheets',
    icon: 'print',
    barColorClass: 'bg-surface-variant',
    iconBgClass: 'bg-surface-container-highest text-on-surface',
    amountTextClass: 'text-on-surface',
    sliderAccentClass: 'accent-primary',
    min: 0,
    max: 5000,
  },
];

export const DEFAULT_USER: UserProfile = {
  name: 'Rohan S.',
  emailOrRollId: 'rohan.21bce1042@iitd.ac.in',
  campusId: 'iitd',
  campusLabel: 'IIT Delhi',
  hostelOrRoute: 'Karakoram',
};

export const HOSTEL_PRESET: CategoryAllocations = {
  food: 4500,
  weekends: 2000,
  transport: 1500,
  clothing: 1500,
  birthday: 1500,
  stationery: 1000,
};

export const DAY_SCHOLAR_PRESET: CategoryAllocations = {
  transport: 3500,
  food: 3000,
  weekends: 2000,
  clothing: 1500,
  stationery: 1000,
  birthday: 1000,
};

export const DEFAULT_BUDGET: BudgetConfig = {
  mode: 'hosteler',
  totalAllowance: 12000,
  categories: { ...HOSTEL_PRESET },
  isCalibrated: true,
};

export function getScaledPreset(
  preset: 'hostel' | 'dayscholar' | 'balanced' | 'reset',
  allowance: number
): CategoryAllocations {
  const safeAllowance = Math.max(0, Math.round(allowance));
  if (preset === 'hostel' && safeAllowance === 12000) {
    return { ...HOSTEL_PRESET };
  }
  if (preset === 'dayscholar' && safeAllowance === 12000) {
    return { ...DAY_SCHOLAR_PRESET };
  }

  let weights: Record<keyof CategoryAllocations, number>;
  if (preset === 'hostel') {
    weights = {
      food: 0.375,
      weekends: 0.167,
      transport: 0.125,
      clothing: 0.125,
      birthday: 0.125,
      stationery: 0.083,
    };
  } else if (preset === 'dayscholar') {
    weights = {
      transport: 0.292,
      food: 0.25,
      weekends: 0.167,
      clothing: 0.125,
      stationery: 0.083,
      birthday: 0.083,
    };
  } else if (preset === 'balanced') {
    weights = {
      food: 0.35,
      weekends: 0.2,
      transport: 0.15,
      clothing: 0.1,
      birthday: 0.1,
      stationery: 0.1,
    };
  } else {
    const split = Math.floor(safeAllowance / 6 / 100) * 100;
    const remainder = safeAllowance - split * 6;
    return {
      food: split + remainder,
      weekends: split,
      transport: split,
      clothing: split,
      birthday: split,
      stationery: split,
    };
  }

  const next: CategoryAllocations = {
    food: Math.round((safeAllowance * weights.food) / 100) * 100,
    weekends: Math.round((safeAllowance * weights.weekends) / 100) * 100,
    transport: Math.round((safeAllowance * weights.transport) / 100) * 100,
    clothing: Math.round((safeAllowance * weights.clothing) / 100) * 100,
    birthday: Math.round((safeAllowance * weights.birthday) / 100) * 100,
    stationery: Math.round((safeAllowance * weights.stationery) / 100) * 100,
  };

  const sum = Object.values(next).reduce((a, b) => a + b, 0);
  if (safeAllowance > 0 && sum !== safeAllowance) {
    next.food = Math.max(0, next.food + (safeAllowance - sum));
  }
  return next;
}

export function getModeBadgeLabel(mode: LivingMode, hostelOrRoute: string): string {
  return mode === 'hosteler'
    ? `Hosteler (${hostelOrRoute || 'Karakoram'})`
    : 'Day Scholar (Commuter)';
}

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-101',
    title: 'Karakoram Night Canteen — Maggi & Cold Coffee',
    category: 'food',
    totalBill: 240,
    splitCount: 2,
    amount: 120,
    paymentMethod: 'UPI',
    date: '2026-11-29',
    note: 'Split 50/50 with Kabir after lab submission',
  },
  {
    id: 'exp-102',
    title: 'Hauz Khas Metro SmartCard Top-up',
    category: 'transport',
    totalBill: 500,
    splitCount: 1,
    amount: 500,
    paymentMethod: 'Metro Card',
    date: '2026-11-28',
    note: 'Monthly Magenta Line commute balance',
  },
  {
    id: 'exp-103',
    title: 'SDA Market Photocopy & Spiral Lab Record',
    category: 'stationery',
    totalBill: 320,
    splitCount: 1,
    amount: 320,
    paymentMethod: 'Cash',
    date: '2026-11-27',
    note: 'CSL204 printed course pack',
  },
  {
    id: 'exp-104',
    title: 'PVR Priya Weekend Cinema & Popcorn',
    category: 'weekends',
    totalBill: 1560,
    splitCount: 3,
    amount: 520,
    paymentMethod: 'UPI',
    date: '2026-11-26',
    note: '3-way UPI split with wingmates',
  },
  {
    id: 'exp-105',
    title: "Ankit's Wing Birthday Cake & Candles",
    category: 'birthday',
    totalBill: 1400,
    splitCount: 4,
    amount: 350,
    paymentMethod: 'UPI',
    date: '2026-11-25',
    note: 'Midnight terrace celebration',
  },
  {
    id: 'exp-106',
    title: 'Rendezvous Dept Hoodie Pre-Order',
    category: 'clothing',
    totalBill: 750,
    splitCount: 1,
    amount: 750,
    paymentMethod: 'Debit Card',
    date: '2026-11-23',
    note: 'Navy fleece edition',
  },
  {
    id: 'exp-107',
    title: 'Swiggy Late-Night Kathi Roll Combo',
    category: 'food',
    totalBill: 540,
    splitCount: 2,
    amount: 270,
    paymentMethod: 'UPI',
    date: '2026-11-22',
    note: 'Shared delivery fee',
  },
  {
    id: 'exp-108',
    title: 'IIT Gate Auto Share to Connaught Place',
    category: 'transport',
    totalBill: 270,
    splitCount: 3,
    amount: 90,
    paymentMethod: 'UPI',
    date: '2026-11-20',
  },
  {
    id: 'exp-109',
    title: 'Chaayos Masala Chai & Bun Maska',
    category: 'food',
    totalBill: 380,
    splitCount: 1,
    amount: 380,
    paymentMethod: 'UPI',
    date: '2026-11-18',
  },
  {
    id: 'exp-110',
    title: 'Rajendra Place Drafting Sheets & Markers',
    category: 'stationery',
    totalBill: 210,
    splitCount: 1,
    amount: 210,
    paymentMethod: 'Cash',
    date: '2026-11-15',
  },
];
