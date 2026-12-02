import React, { useState, useEffect } from 'react';
import { X, Target, Check, AlertCircle } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { formatCurrency } from '../utils/formatters';

const BUDGET_PRESETS = [25000, 40000, 60000, 75000, 100000];

export default function BudgetModal({ isOpen, onClose }) {
  const { monthlyBudget, setMonthlyBudget, currency, summaryMetrics, showToast } = useExpenses();
  const [inputVal, setInputVal] = useState(String(monthlyBudget));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setInputVal(String(monthlyBudget));
      setError('');
    }
  }, [isOpen, monthlyBudget]);

  if (!isOpen) return null;

  const numericVal = Number(inputVal);
  const previewPercent =
    numericVal > 0 ? Math.min(999, Math.round((summaryMetrics.totalExpense / numericVal) * 100)) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputVal || Number.isNaN(numericVal) || numericVal < 500) {
      setError('Please enter a valid monthly budget of at least 500.');
      return;
    }
    setMonthlyBudget(Math.round(numericVal));
    if (showToast) {
      showToast(`Monthly budget target updated to ${formatCurrency(numericVal, currency.symbol)}`, 'success');
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <Target size={20} />
            </div>
            <div>
              <h3>Configure Monthly Budget</h3>
              <p>Set your target spending cap per month</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label htmlFor="budget-limit-input">Monthly Expense Limit ({currency.symbol})</label>
            <input
              id="budget-limit-input"
              type="number"
              min="500"
              step="500"
              className={`form-control ${error ? 'input-error' : ''}`}
              value={inputVal}
              onChange={(e) => {
                setInputVal(e.target.value);
                setError('');
              }}
              placeholder="e.g. 60000"
              autoFocus
            />
            {error && (
              <span className="field-error">
                <AlertCircle size={13} /> {error}
              </span>
            )}
          </div>

          <div className="budget-presets-section">
            <span className="preset-label">Quick Presets:</span>
            <div className="preset-chips">
              {BUDGET_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`preset-chip ${Number(inputVal) === amt ? 'active' : ''}`}
                  onClick={() => {
                    setInputVal(String(amt));
                    setError('');
                  }}
                >
                  {formatCurrency(amt, currency.symbol)}
                </button>
              ))}
            </div>
          </div>

          <div className="budget-preview-box">
            <div className="budget-preview-row">
              <span>Current Period Expenses</span>
              <strong>{formatCurrency(summaryMetrics.totalExpense, currency.symbol)}</strong>
            </div>
            <div className="budget-preview-row">
              <span>Projected Utilization</span>
              <strong
                className={
                  previewPercent >= 100
                    ? 'text-danger'
                    : previewPercent >= 75
                    ? 'text-warning'
                    : 'text-success'
                }
              >
                {previewPercent}% of target
              </strong>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Check size={16} />
              <span>Save Budget Target</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
