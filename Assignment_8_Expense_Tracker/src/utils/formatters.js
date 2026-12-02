// ==========================================================================
// FinPulse Pro — Formatting, CSV Export & Chart Data Aggregation Utilities
// ==========================================================================

import { CATEGORY_MAP } from '../data/seedTransactions';

const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Formats a numeric amount with currency symbol and locale separators.
 */
export function formatCurrency(amount, symbol = '₹') {
  const num = Number(amount) || 0;
  const isNegative = num < 0;
  const absVal = Math.abs(num);
  const locale = symbol === '₹' ? 'en-IN' : 'en-US';
  const formatted = absVal.toLocaleString(locale, {
    minimumFractionDigits: Number.isInteger(absVal) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${isNegative ? '-' : ''}${symbol}${formatted}`;
}

/**
 * Formats compact currency for chart axes (e.g. ₹25k).
 */
export function formatCompactCurrency(amount, symbol = '₹') {
  const num = Number(amount) || 0;
  if (Math.abs(num) >= 100000) {
    return `${symbol}${(num / 100000).toFixed(1)}L`;
  }
  if (Math.abs(num) >= 1000) {
    return `${symbol}${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k`;
  }
  return `${symbol}${num}`;
}

/**
 * Extracts YYYY-MM from a YYYY-MM-DD string.
 */
export function getMonthKey(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  return dateStr.slice(0, 7);
}

/**
 * Formats YYYY-MM into 'October 2026' or 'Oct 2026'.
 */
export function formatMonthLabel(monthKey, short = false) {
  if (!monthKey || monthKey === 'all') return 'All Months';
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return monthKey;
  const names = short ? MONTH_NAMES_SHORT : MONTH_NAMES_FULL;
  return `${names[month - 1]} ${year}`;
}

/**
 * Formats YYYY-MM-DD into '14 Oct 2026'.
 */
export function formatDate(dateStr, short = false) {
  if (!dateStr) return '—';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  const monthName = MONTH_NAMES_SHORT[month - 1] || '';
  return short ? `${day} ${monthName}` : `${day} ${monthName} ${year}`;
}

/**
 * Returns today's date in YYYY-MM-DD format.
 */
export function getTodayISO() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Aggregates expense transactions by category for the Pie/Donut Chart.
 */
export function buildCategoryPieData(transactions) {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const grouped = {};
  expenses.forEach((t) => {
    const cat = t.category || 'Other';
    if (!grouped[cat]) {
      const meta = CATEGORY_MAP[cat] || { color: '#6366f1', bg: 'rgba(99,102,241,0.16)' };
      grouped[cat] = {
        name: cat,
        value: 0,
        count: 0,
        color: meta.color,
        bg: meta.bg,
      };
    }
    grouped[cat].value += Number(t.amount || 0);
    grouped[cat].count += 1;
  });

  return Object.values(grouped)
    .map((item) => ({
      ...item,
      value: Math.round(item.value * 100) / 100,
      percentage: totalExpense > 0 ? Number(((item.value / totalExpense) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Builds Monthly Income vs Expense data for the Bar Chart.
 */
export function buildMonthlyComparisonData(allTransactions) {
  const monthMap = {};

  allTransactions.forEach((t) => {
    const mKey = getMonthKey(t.date);
    if (!mKey) return;
    if (!monthMap[mKey]) {
      monthMap[mKey] = {
        monthKey: mKey,
        label: formatMonthLabel(mKey, true),
        Income: 0,
        Expense: 0,
      };
    }
    const amt = Number(t.amount || 0);
    if (t.type === 'income') {
      monthMap[mKey].Income += amt;
    } else {
      monthMap[mKey].Expense += amt;
    }
  });

  return Object.values(monthMap)
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .map((item) => ({
      ...item,
      Income: Math.round(item.Income),
      Expense: Math.round(item.Expense),
      Net: Math.round(item.Income - item.Expense),
    }));
}

/**
 * Builds Weekly Income vs Expense breakdown for a single selected month or filtered dataset.
 */
export function buildWeeklyComparisonData(transactions) {
  const weeks = [
    { label: 'Week 1 (1–7)', Income: 0, Expense: 0 },
    { label: 'Week 2 (8–14)', Income: 0, Expense: 0 },
    { label: 'Week 3 (15–21)', Income: 0, Expense: 0 },
    { label: 'Week 4 (22+)', Income: 0, Expense: 0 },
  ];

  transactions.forEach((t) => {
    if (!t.date) return;
    const day = Number(t.date.split('-')[2] || 1);
    const bucketIdx = Math.min(3, Math.floor((day - 1) / 7));
    const amt = Number(t.amount || 0);
    if (t.type === 'income') {
      weeks[bucketIdx].Income += amt;
    } else {
      weeks[bucketIdx].Expense += amt;
    }
  });

  return weeks.map((w) => ({
    ...w,
    Income: Math.round(w.Income),
    Expense: Math.round(w.Expense),
    Net: Math.round(w.Income - w.Expense),
  }));
}

/**
 * Builds Per-Day Expenses trend data for the Line / Area Chart.
 */
export function buildDailyExpenseTrendData(transactions) {
  const dayMap = {};

  transactions.forEach((t) => {
    if (!t.date) return;
    if (!dayMap[t.date]) {
      dayMap[t.date] = {
        date: t.date,
        dayLabel: formatDate(t.date, true),
        Expense: 0,
        Income: 0,
        count: 0,
        topItem: '',
        topAmount: 0,
      };
    }
    const amt = Number(t.amount || 0);
    if (t.type === 'expense') {
      dayMap[t.date].Expense += amt;
      dayMap[t.date].count += 1;
      if (amt >= dayMap[t.date].topAmount) {
        dayMap[t.date].topAmount = amt;
        dayMap[t.date].topItem = t.title;
      }
    } else {
      dayMap[t.date].Income += amt;
    }
  });

  // Return sorted chronologically; filter to days that have activity or keep all dates
  return Object.values(dayMap)
    .filter((d) => d.Expense > 0 || d.Income > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      ...d,
      Expense: Math.round(d.Expense),
      Income: Math.round(d.Income),
    }));
}

/**
 * Exports an array of transactions to a downloadable UTF-8 CSV file.
 */
export function exportTransactionsToCSV(transactions, currencyCode = 'INR', periodLabel = 'All_Months') {
  if (!transactions || transactions.length === 0) return false;

  const headers = [
    'Transaction ID',
    'Date',
    'Title / Description',
    'Type',
    'Category',
    'Payment Method',
    `Amount (${currencyCode})`,
    'Notes',
  ];

  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = transactions.map((t) => [
    escapeCSV(t.id),
    escapeCSV(t.date),
    escapeCSV(t.title),
    escapeCSV(t.type === 'income' ? 'Income' : 'Expense'),
    escapeCSV(t.category),
    escapeCSV(t.paymentMethod || 'UPI'),
    escapeCSV(Number(t.amount || 0).toFixed(2)),
    escapeCSV(t.notes || ''),
  ]);

  // Add summary footer rows
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const netBalance = totalIncome - totalExpense;

  const csvLines = [
    headers.map(escapeCSV).join(','),
    ...rows.map((r) => r.join(',')),
    '',
    `"SUMMARY (${periodLabel})"`,
    `"Total Income","${totalIncome.toFixed(2)}"`,
    `"Total Expense","${totalExpense.toFixed(2)}"`,
    `"Net Savings / Balance","${netBalance.toFixed(2)}"`,
  ];

  // Prepend UTF-8 BOM so Microsoft Excel renders ₹ and special characters properly
  const csvContent = '\uFEFF' + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const safePeriod = periodLabel.replace(/[^a-zA-Z0-9_-]/g, '_');
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `FinPulse_Expenses_${safePeriod}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
