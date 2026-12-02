import React from 'react';
import {
  Wallet,
  Calendar,
  Download,
  Target,
  Sparkles,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { CURRENCIES } from '../data/seedTransactions';
import { formatMonthLabel } from '../utils/formatters';

export default function Header({ onOpenBudgetModal }) {
  const {
    availableMonths,
    selectedMonth,
    setSelectedMonth,
    currencyCode,
    setCurrencyCode,
    filteredTransactions,
    handleExportCSV,
  } = useExpenses();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand Identity */}
        <div className="brand-block">
          <div className="brand-logo">
            <Wallet size={22} />
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <h1>FinPulse Pro</h1>
              <span className="brand-pill">
                <Sparkles size={11} /> Assignment 8
              </span>
            </div>
            <p className="brand-subtitle">Personal Expense Tracker & Recharts Analytics</p>
          </div>
        </div>

        {/* Controls & Global Actions */}
        <div className="navbar-actions">
          {/* Month / Period Selector */}
          <div className="control-pill" title="Select Monthly Summary Period">
            <Calendar size={15} className="control-icon" />
            <select
              aria-label="Select Month Period"
              className="pill-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="all">All Months (Full History)</option>
              {availableMonths.map((mKey) => (
                <option key={mKey} value={mKey}>
                  {formatMonthLabel(mKey)}
                </option>
              ))}
            </select>
          </div>

          {/* Currency Selector */}
          <div className="control-pill currency-pill" title="Select Display Currency">
            <select
              aria-label="Select Currency"
              className="pill-select"
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Set Monthly Budget */}
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onOpenBudgetModal}
            title="Configure monthly budget limit"
          >
            <Target size={16} />
            <span className="hide-sm">Budget Goal</span>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            className="btn btn-primary export-btn"
            onClick={handleExportCSV}
            disabled={filteredTransactions.length === 0}
            title="Download filtered transactions as CSV"
          >
            <Download size={16} />
            <span>Export CSV</span>
            <span className="count-chip">{filteredTransactions.length}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
