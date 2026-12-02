import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { CURRENCIES } from '../data/seedTransactions';
import {
  getMonthKey,
  getTodayISO,
  formatMonthLabel,
  exportTransactionsToCSV,
} from '../utils/formatters';

const ExpenseContext = createContext(null);

const STORAGE_KEYS = {
  TRANSACTIONS: 'finpulse_transactions_v2',
  BUDGET: 'finpulse_monthly_budget_v2',
  CURRENCY: 'finpulse_currency_v2',
};

export function ExpenseProvider({ children }) {
  // 1. Load initial transactions from localStorage (starts empty for user's own data)
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Failed to read transactions from localStorage:', err);
    }
    return [];
  });

  // 2. Monthly Budget Limit (persisted)
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BUDGET);
      return saved ? Number(saved) || 60000 : 60000;
    } catch {
      return 60000;
    }
  });

  // 3. Currency preference (persisted)
  const [currencyCode, setCurrencyCode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENCY) || 'INR';
    } catch {
      return 'INR';
    }
  });

  const currency = useMemo(
    () => CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0],
    [currencyCode]
  );

  // 4. Period & Filter states
  const currentMonthKey = useMemo(() => getMonthKey(getTodayISO()), []);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  // 5. Editing state & Toast notifications
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [toast, setToast] = useState(null);

  // Sync transactions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (err) {
      console.error('Failed to persist transactions:', err);
    }
  }, [transactions]);

  // Sync monthly budget to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(monthlyBudget));
    } catch (err) {
      console.error('Failed to persist monthly budget:', err);
    }
  }, [monthlyBudget]);

  // Sync currency to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, currencyCode);
    } catch (err) {
      console.error('Failed to persist currency:', err);
    }
  }, [currencyCode]);

  // Auto-dismiss toast after 5 seconds
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      setToast(null);
    }, 5500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message, type = 'success', undoItem = null) => {
    setToast({ id: Date.now(), message, type, undoItem });
  }, []);

  // Available months from dataset + current month
  const availableMonths = useMemo(() => {
    const set = new Set([currentMonthKey]);
    transactions.forEach((t) => {
      const m = getMonthKey(t.date);
      if (m) set.add(m);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions, currentMonthKey]);

  // Transactions scoped to the selected month (or all months)
  const periodTransactions = useMemo(() => {
    if (selectedMonth === 'all') return transactions;
    return transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
  }, [transactions, selectedMonth]);

  // Filtered and sorted transactions for the list & charts
  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return periodTransactions
      .filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (paymentFilter !== 'all' && t.paymentMethod !== paymentFilter) return false;

        if (query) {
          const matchTitle = t.title?.toLowerCase().includes(query);
          const matchCat = t.category?.toLowerCase().includes(query);
          const matchNotes = t.notes?.toLowerCase().includes(query);
          const matchPayment = t.paymentMethod?.toLowerCase().includes(query);
          if (!matchTitle && !matchCat && !matchNotes && !matchPayment) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'date-asc':
            return a.date.localeCompare(b.date);
          case 'amount-desc':
            return Number(b.amount) - Number(a.amount);
          case 'amount-asc':
            return Number(a.amount) - Number(b.amount);
          case 'title-asc':
            return a.title.localeCompare(b.title);
          case 'date-desc':
          default:
            return b.date.localeCompare(a.date);
        }
      });
  }, [periodTransactions, typeFilter, categoryFilter, paymentFilter, searchQuery, sortBy]);

  // Executive Summary Metrics for the active period
  const summaryMetrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    let largestExpense = null;
    const distinctExpenseDays = new Set();

    periodTransactions.forEach((t) => {
      const amt = Number(t.amount || 0);
      if (t.type === 'income') {
        totalIncome += amt;
        incomeCount += 1;
      } else {
        totalExpense += amt;
        expenseCount += 1;
        if (t.date) distinctExpenseDays.add(t.date);
        if (!largestExpense || amt > Number(largestExpense.amount)) {
          largestExpense = t;
        }
      }
    });

    const netBalance = totalIncome - totalExpense;
    const savingsRate =
      totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

    // Effective budget scales by number of active months if 'All Months' is selected
    const activeMonthCount =
      selectedMonth === 'all' ? Math.max(1, availableMonths.length) : 1;
    const effectiveBudget = monthlyBudget * activeMonthCount;
    const budgetUsedPercent =
      effectiveBudget > 0 ? Math.min(999, Math.round((totalExpense / effectiveBudget) * 100)) : 0;

    const daysCount = Math.max(1, distinctExpenseDays.size);
    const dailyAverageExpense = expenseCount > 0 ? Math.round(totalExpense / daysCount) : 0;

    return {
      totalIncome,
      totalExpense,
      netBalance,
      savingsRate,
      effectiveBudget,
      budgetUsedPercent,
      dailyAverageExpense,
      largestExpense,
      incomeCount,
      expenseCount,
      totalCount: periodTransactions.length,
    };
  }, [periodTransactions, monthlyBudget, selectedMonth, availableMonths.length]);

  // CRUD Operations
  const addTransaction = useCallback(
    (payload) => {
      const newTxn = {
        id: `txn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        title: payload.title.trim(),
        amount: Number(payload.amount),
        type: payload.type || 'expense',
        category: payload.category,
        paymentMethod: payload.paymentMethod || 'UPI',
        date: payload.date || getTodayISO(),
        notes: (payload.notes || '').trim(),
      };

      setTransactions((prev) => [newTxn, ...prev]);

      // If the added transaction belongs to a month other than selectedMonth (and not 'all'), switch to its month
      const txnMonth = getMonthKey(newTxn.date);
      if (selectedMonth !== 'all' && txnMonth && txnMonth !== selectedMonth) {
        setSelectedMonth(txnMonth);
      }

      showToast(
        `Added ${newTxn.type === 'income' ? 'income' : 'expense'}: "${newTxn.title}"`,
        'success'
      );
      return newTxn;
    },
    [selectedMonth, showToast]
  );

  const updateTransaction = useCallback(
    (id, payload) => {
      setTransactions((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                title: payload.title.trim(),
                amount: Number(payload.amount),
                type: payload.type,
                category: payload.category,
                paymentMethod: payload.paymentMethod,
                date: payload.date,
                notes: (payload.notes || '').trim(),
              }
            : item
        )
      );
      setEditingTransaction(null);
      showToast(`Updated transaction "${payload.title.trim()}"`, 'info');
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id) => {
      const target = transactions.find((t) => t.id === id);
      if (!target) return;
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      if (editingTransaction?.id === id) {
        setEditingTransaction(null);
      }
      showToast(`Deleted "${target.title}"`, 'warning', target);
    },
    [transactions, editingTransaction, showToast]
  );

  const undoLastDelete = useCallback(() => {
    if (!toast?.undoItem) return;
    const restored = toast.undoItem;
    setTransactions((prev) => [restored, ...prev]);
    setToast({
      id: Date.now(),
      message: `Restored "${restored.title}"`,
      type: 'success',
      undoItem: null,
    });
  }, [toast]);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    setEditingTransaction(null);
    showToast('Cleared all transactions.', 'warning');
  }, [showToast]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setCategoryFilter('all');
    setTypeFilter('all');
    setPaymentFilter('all');
    setSortBy('date-desc');
  }, []);

  const handleExportCSV = useCallback(() => {
    const periodLabel = formatMonthLabel(selectedMonth);
    const success = exportTransactionsToCSV(
      filteredTransactions,
      currency.code,
      periodLabel
    );
    if (success) {
      showToast(
        `Exported ${filteredTransactions.length} transactions to CSV (${periodLabel})`,
        'success'
      );
    } else {
      showToast('No transactions available to export for current filter', 'warning');
    }
  }, [filteredTransactions, selectedMonth, currency.code, showToast]);

  const value = {
    transactions,
    periodTransactions,
    filteredTransactions,
    summaryMetrics,
    availableMonths,
    selectedMonth,
    setSelectedMonth,
    monthlyBudget,
    setMonthlyBudget,
    currency,
    currencyCode,
    setCurrencyCode,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    typeFilter,
    setTypeFilter,
    paymentFilter,
    setPaymentFilter,
    sortBy,
    setSortBy,
    resetFilters,
    editingTransaction,
    setEditingTransaction,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    undoLastDelete,
    clearAllTransactions,
    handleExportCSV,
    toast,
    setToast,
  };

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}
