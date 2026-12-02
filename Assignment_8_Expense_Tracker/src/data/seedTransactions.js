// ==========================================================================
// FinPulse Pro — Category Metadata, Payment Methods & Seed Dataset
// ==========================================================================

export const EXPENSE_CATEGORIES = [
  { id: 'Food & Dining', label: 'Food & Dining', color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.16)', icon: 'Utensils' },
  { id: 'Housing & Rent', label: 'Housing & Rent', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.16)', icon: 'Home' },
  { id: 'Transportation', label: 'Transportation', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.16)', icon: 'Car' },
  { id: 'Tech & Subscriptions', label: 'Tech & Subscriptions', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.16)', icon: 'Laptop' },
  { id: 'Shopping', label: 'Shopping', color: '#ec4899', bg: 'rgba(236, 72, 153, 0.16)', icon: 'ShoppingBag' },
  { id: 'Utilities & Bills', label: 'Utilities & Bills', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.16)', icon: 'Zap' },
  { id: 'Healthcare', label: 'Healthcare', color: '#10b981', bg: 'rgba(16, 185, 129, 0.16)', icon: 'HeartPulse' },
  { id: 'Entertainment', label: 'Entertainment', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.16)', icon: 'Film' },
  { id: 'Education', label: 'Education', color: '#14b8a6', bg: 'rgba(20, 184, 166, 0.16)', icon: 'GraduationCap' },
];

export const INCOME_CATEGORIES = [
  { id: 'Salary', label: 'Salary', color: '#10b981', bg: 'rgba(16, 185, 129, 0.16)', icon: 'Briefcase' },
  { id: 'Freelance', label: 'Freelance', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.16)', icon: 'Code' },
  { id: 'Investments', label: 'Investments', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.16)', icon: 'TrendingUp' },
  { id: 'Grants & Stipend', label: 'Grants & Stipend', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.16)', icon: 'Award' },
  { id: 'Other Income', label: 'Other Income', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.16)', icon: 'Coins' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const CATEGORY_MAP = ALL_CATEGORIES.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {});

export const PAYMENT_METHODS = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Net Banking',
  'Cash',
];

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
];

export const QUICK_PRESETS = [
  {
    title: 'Artisan Coffee & Croissant',
    amount: 320,
    type: 'expense',
    category: 'Food & Dining',
    paymentMethod: 'UPI',
    notes: 'Morning cafe stop before lectures',
  },
  {
    title: 'Weekly Supermarket Groceries',
    amount: 2150,
    type: 'expense',
    category: 'Food & Dining',
    paymentMethod: 'Credit Card',
    notes: 'Fresh produce, dairy, and pantry staples',
  },
  {
    title: 'Metro Card & Cab Commute',
    amount: 650,
    type: 'expense',
    category: 'Transportation',
    paymentMethod: 'UPI',
    notes: 'Daily city transit pass recharge',
  },
  {
    title: 'Cloud Server & GitHub Copilot',
    amount: 1450,
    type: 'expense',
    category: 'Tech & Subscriptions',
    paymentMethod: 'Credit Card',
    notes: 'Monthly developer tooling subscriptions',
  },
  {
    title: 'UI/UX Freelance Milestone',
    amount: 18500,
    type: 'income',
    category: 'Freelance',
    paymentMethod: 'Net Banking',
    notes: 'Client dashboard prototype delivery',
  },
];

// Helper to build YYYY-MM-DD relative to today's month
function buildRelativeDate(monthsAgo, dayOfMonth) {
  const now = new Date();
  const targetYear = now.getFullYear();
  const targetMonth = now.getMonth() - monthsAgo;
  const maxDaysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, dayOfMonth), maxDaysInMonth);
  const dateObj = new Date(targetYear, targetMonth, safeDay);

  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function generateSeedTransactions() {
  return [
    // ==================== CURRENT MONTH (monthsAgo = 0) ====================
    {
      id: 'txn-101',
      title: 'Monthly Software Engineering Salary',
      amount: 85000,
      type: 'income',
      category: 'Salary',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(0, 1),
      notes: 'Primary monthly compensation deposit',
    },
    {
      id: 'txn-102',
      title: 'Apartment Rent & Maintenance',
      amount: 22000,
      type: 'expense',
      category: 'Housing & Rent',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(0, 2),
      notes: '2BHK apartment monthly lease + society charges',
    },
    {
      id: 'txn-103',
      title: 'High-Speed Fiber Internet & Wi-Fi',
      amount: 1179,
      type: 'expense',
      category: 'Utilities & Bills',
      paymentMethod: 'UPI',
      date: buildRelativeDate(0, 3),
      notes: '300 Mbps unlimited broadband plan',
    },
    {
      id: 'txn-104',
      title: 'Organic Supermarket Groceries',
      amount: 3450,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(0, 4),
      notes: 'Monthly staples, fruits, vegetables, and oats',
    },
    {
      id: 'txn-105',
      title: 'AWS Cloud & OpenAI API Credits',
      amount: 2450,
      type: 'expense',
      category: 'Tech & Subscriptions',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(0, 6),
      notes: 'Hosting side projects and AI development API usage',
    },
    {
      id: 'txn-106',
      title: 'Uber Airport & Metro Pass Recharge',
      amount: 1850,
      type: 'expense',
      category: 'Transportation',
      paymentMethod: 'UPI',
      date: buildRelativeDate(0, 7),
      notes: 'Weekly office commute and metro smart card top-up',
    },
    {
      id: 'txn-107',
      title: 'React & System Design Workshop',
      amount: 3200,
      type: 'expense',
      category: 'Education',
      paymentMethod: 'Debit Card',
      date: buildRelativeDate(0, 9),
      notes: 'Advanced frontend architecture course enrollment',
    },
    {
      id: 'txn-108',
      title: 'Freelance FinTech Dashboard Audit',
      amount: 24000,
      type: 'income',
      category: 'Freelance',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(0, 10),
      notes: 'Performance optimization consultancy payout',
    },
    {
      id: 'txn-109',
      title: 'Electricity & Smart Grid Utility Bill',
      amount: 2680,
      type: 'expense',
      category: 'Utilities & Bills',
      paymentMethod: 'UPI',
      date: buildRelativeDate(0, 11),
      notes: 'Monthly home electricity bill payment',
    },
    {
      id: 'txn-110',
      title: 'Specialty Coffee & Team Lunch',
      amount: 1640,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'UPI',
      date: buildRelativeDate(0, 12),
      notes: 'Bistro lunch with engineering team',
    },
    {
      id: 'txn-111',
      title: 'Mechanical Keyboard Keycaps & USB-C Hub',
      amount: 4299,
      type: 'expense',
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(0, 14),
      notes: 'Desk setup ergonomic upgrade',
    },
    {
      id: 'txn-112',
      title: 'Annual Dental Checkup & Vitamins',
      amount: 1950,
      type: 'expense',
      category: 'Healthcare',
      paymentMethod: 'Debit Card',
      date: buildRelativeDate(0, 15),
      notes: 'Preventive wellness screening and supplements',
    },
    {
      id: 'txn-113',
      title: 'IMAX Sci-Fi Premiere & Snacks',
      amount: 1380,
      type: 'expense',
      category: 'Entertainment',
      paymentMethod: 'UPI',
      date: buildRelativeDate(0, 17),
      notes: 'Weekend movie night with friends',
    },
    {
      id: 'txn-114',
      title: 'Nifty 50 Index Dividend Payout',
      amount: 6400,
      type: 'income',
      category: 'Investments',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(0, 18),
      notes: 'Quarterly equity portfolio dividend credit',
    },
    {
      id: 'txn-115',
      title: 'Weekend Pan-Asian Dinner & Desserts',
      amount: 2320,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(0, 19),
      notes: 'Family dinner outing',
    },
    {
      id: 'txn-116',
      title: 'Fuel Refill & Highway Toll Fastag',
      amount: 2900,
      type: 'expense',
      category: 'Transportation',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(0, 21),
      notes: 'Full tank petrol and expressway toll recharge',
    },

    // ==================== 1 MONTH AGO (monthsAgo = 1) ====================
    {
      id: 'txn-201',
      title: 'Monthly Software Engineering Salary',
      amount: 85000,
      type: 'income',
      category: 'Salary',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(1, 1),
      notes: 'Primary monthly salary credit',
    },
    {
      id: 'txn-202',
      title: 'Apartment Rent & Maintenance',
      amount: 22000,
      type: 'expense',
      category: 'Housing & Rent',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(1, 2),
      notes: 'Monthly residential rent transfer',
    },
    {
      id: 'txn-203',
      title: 'Supermarket Groceries & Household Supplies',
      amount: 5800,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(1, 6),
      notes: 'Monthly groceries and kitchen essentials',
    },
    {
      id: 'txn-204',
      title: 'Running Shoes & Athleisure Apparel',
      amount: 6499,
      type: 'expense',
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(1, 11),
      notes: 'Marathon training footwear',
    },
    {
      id: 'txn-205',
      title: 'Electricity, Gas & Fiber Broadband',
      amount: 3920,
      type: 'expense',
      category: 'Utilities & Bills',
      paymentMethod: 'UPI',
      date: buildRelativeDate(1, 14),
      notes: 'Combined monthly utility bills',
    },
    {
      id: 'txn-206',
      title: 'Open-Source Bug Bounty & Research Grant',
      amount: 15000,
      type: 'income',
      category: 'Grants & Stipend',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(1, 19),
      notes: 'Security patch reward for web framework',
    },
    {
      id: 'txn-207',
      title: 'City Commute, Metro & Cab Rides',
      amount: 3400,
      type: 'expense',
      category: 'Transportation',
      paymentMethod: 'UPI',
      date: buildRelativeDate(1, 23),
      notes: 'Monthly transit expenses',
    },
    {
      id: 'txn-208',
      title: 'Live Indie Concert Tickets & Spotify Duo',
      amount: 2750,
      type: 'expense',
      category: 'Entertainment',
      paymentMethod: 'UPI',
      date: buildRelativeDate(1, 26),
      notes: 'Weekend live music event',
    },

    // ==================== 2 MONTHS AGO (monthsAgo = 2) ====================
    {
      id: 'txn-301',
      title: 'Monthly Software Engineering Salary',
      amount: 82000,
      type: 'income',
      category: 'Salary',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(2, 1),
      notes: 'Monthly payroll deposit',
    },
    {
      id: 'txn-302',
      title: 'Apartment Rent & Maintenance',
      amount: 22000,
      type: 'expense',
      category: 'Housing & Rent',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(2, 3),
      notes: 'Monthly rent payment',
    },
    {
      id: 'txn-303',
      title: 'Dining Out, Cafes & Monthly Groceries',
      amount: 7450,
      type: 'expense',
      category: 'Food & Dining',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(2, 10),
      notes: 'Groceries and weekend restaurant visits',
    },
    {
      id: 'txn-304',
      title: '27-inch 4K Monitor Upgrade',
      amount: 14500,
      type: 'expense',
      category: 'Tech & Subscriptions',
      paymentMethod: 'Credit Card',
      date: buildRelativeDate(2, 16),
      notes: 'External display for coding workstation',
    },
    {
      id: 'txn-305',
      title: 'Freelance API Integration Project',
      amount: 19500,
      type: 'income',
      category: 'Freelance',
      paymentMethod: 'Net Banking',
      date: buildRelativeDate(2, 21),
      notes: 'Payment gateway integration milestone',
    },
    {
      id: 'txn-306',
      title: 'Utilities, Gym Membership & Healthcare',
      amount: 5100,
      type: 'expense',
      category: 'Healthcare',
      paymentMethod: 'Debit Card',
      date: buildRelativeDate(2, 25),
      notes: 'Quarterly fitness membership + utilities',
    },
  ];
}
