import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Edit3,
  ArrowDownRight,
  ArrowUpRight,
  Sparkles,
  AlertCircle,
  X,
  Check,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  QUICK_PRESETS,
} from '../data/seedTransactions';
import { getTodayISO, formatCurrency } from '../utils/formatters';

export default function TransactionForm() {
  const {
    addTransaction,
    updateTransaction,
    editingTransaction,
    setEditingTransaction,
    currency,
  } = useExpenses();

  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [date, setDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  // Sync form when editingTransaction changes
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type || 'expense');
      setTitle(editingTransaction.title || '');
      setAmount(String(editingTransaction.amount || ''));
      setCategory(
        editingTransaction.category ||
          (editingTransaction.type === 'income'
            ? INCOME_CATEGORIES[0].id
            : EXPENSE_CATEGORIES[0].id)
      );
      setPaymentMethod(editingTransaction.paymentMethod || PAYMENT_METHODS[0]);
      setDate(editingTransaction.date || getTodayISO());
      setNotes(editingTransaction.notes || '');
      setErrors({});
    }
  }, [editingTransaction]);

  // Switch default category when switching between Expense & Income
  const handleTypeSwitch = (newType) => {
    setType(newType);
    const validCategories =
      newType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!validCategories.some((c) => c.id === category)) {
      setCategory(validCategories[0].id);
    }
  };

  // Apply a 1-click quick preset into controlled form fields
  const handleApplyPreset = (preset) => {
    setType(preset.type);
    setTitle(preset.title);
    setAmount(String(preset.amount));
    setCategory(preset.category);
    setPaymentMethod(preset.paymentMethod);
    setDate(getTodayISO());
    setNotes(preset.notes || '');
    setErrors({});
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!title.trim() || title.trim().length < 2) {
      nextErrors.title = 'Enter a description (at least 2 characters).';
    }
    const numAmount = Number(amount);
    if (!amount || Number.isNaN(numAmount) || numAmount <= 0) {
      nextErrors.amount = 'Enter a positive amount greater than 0.';
    } else if (numAmount > 100000000) {
      nextErrors.amount = 'Amount exceeds maximum allowed limit.';
    }
    if (!category) {
      nextErrors.category = 'Select a category.';
    }
    if (!date) {
      nextErrors.date = 'Select a valid transaction date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setNotes('');
    setDate(getTodayISO());
    setErrors({});
    setEditingTransaction(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title,
      amount: Number(amount),
      type,
      category,
      paymentMethod,
      date,
      notes,
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }

    resetForm();
  };

  const activeCategories =
    type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <aside className="form-panel glass-card" aria-label="Transaction Entry Form">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <div
            className={`panel-icon ${
              editingTransaction ? 'icon-amber' : 'icon-indigo'
            }`}
          >
            {editingTransaction ? <Edit3 size={18} /> : <PlusCircle size={18} />}
          </div>
          <div>
            <h3>
              {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
            </h3>
            <p>
              {editingTransaction
                ? `Updating "${editingTransaction.title}"`
                : 'Controlled form with live validation'}
            </p>
          </div>
        </div>

        {editingTransaction && (
          <button
            type="button"
            className="btn-cancel-edit"
            onClick={resetForm}
            title="Cancel editing"
          >
            <X size={14} /> Cancel
          </button>
        )}
      </div>

      {/* Controlled Form */}
      <form onSubmit={handleSubmit} className="txn-form" noValidate>
        {/* Type Switcher (Expense vs Income) */}
        <div className="type-toggle-group" role="radiogroup" aria-label="Transaction Type">
          <button
            type="button"
            className={`type-toggle-btn ${
              type === 'expense' ? 'active-expense' : ''
            }`}
            onClick={() => handleTypeSwitch('expense')}
          >
            <ArrowDownRight size={16} />
            <span>Expense</span>
          </button>
          <button
            type="button"
            className={`type-toggle-btn ${
              type === 'income' ? 'active-income' : ''
            }`}
            onClick={() => handleTypeSwitch('income')}
          >
            <ArrowUpRight size={16} />
            <span>Income</span>
          </button>
        </div>

        {/* Title / Description */}
        <div className="form-group">
          <label htmlFor="txn-title">Title / Description *</label>
          <input
            id="txn-title"
            type="text"
            className={`form-control ${errors.title ? 'input-error' : ''}`}
            placeholder={
              type === 'expense'
                ? 'e.g., Supermarket Groceries, Broadband Bill'
                : 'e.g., Monthly Salary, Freelance Payout'
            }
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
            }}
          />
          {errors.title && (
            <span className="field-error">
              <AlertCircle size={12} /> {errors.title}
            </span>
          )}
        </div>

        {/* Amount & Date Row */}
        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="txn-amount">Amount ({currency.symbol}) *</label>
            <input
              id="txn-amount"
              type="number"
              min="1"
              step="any"
              className={`form-control mono-input ${
                errors.amount ? 'input-error' : ''
              }`}
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount)
                  setErrors((prev) => ({ ...prev, amount: '' }));
              }}
            />
            {errors.amount && (
              <span className="field-error">
                <AlertCircle size={12} /> {errors.amount}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="txn-date">Date *</label>
            <input
              id="txn-date"
              type="date"
              className={`form-control ${errors.date ? 'input-error' : ''}`}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
              }}
            />
            {errors.date && (
              <span className="field-error">
                <AlertCircle size={12} /> {errors.date}
              </span>
            )}
          </div>
        </div>

        {/* Category & Payment Method Row */}
        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="txn-category">Category *</label>
            <select
              id="txn-category"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {activeCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="txn-payment">Payment Method</label>
            <select
              id="txn-payment"
              className="form-control"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Notes */}
        <div className="form-group">
          <label htmlFor="txn-notes">Notes / Memo (Optional)</label>
          <input
            id="txn-notes"
            type="text"
            className="form-control"
            placeholder="Add vendor details, invoice number, or context..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className={`btn btn-submit ${
            editingTransaction
              ? 'btn-amber'
              : type === 'income'
              ? 'btn-emerald'
              : 'btn-primary'
          }`}
        >
          {editingTransaction ? (
            <>
              <Check size={17} />
              <span>Save Transaction Changes</span>
            </>
          ) : (
            <>
              <PlusCircle size={17} />
              <span>
                Add {type === 'income' ? 'Income' : 'Expense'} Entry
              </span>
            </>
          )}
        </button>
      </form>
    </aside>
  );
}
