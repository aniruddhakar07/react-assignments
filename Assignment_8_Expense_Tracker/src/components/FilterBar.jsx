import React from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  X,
  RotateCcw,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../data/seedTransactions';

export default function FilterBar() {
  const {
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
  } = useExpenses();

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'all' ||
    typeFilter !== 'all' ||
    paymentFilter !== 'all' ||
    sortBy !== 'date-desc';

  return (
    <div className="filter-bar glass-card" aria-label="Transaction Filters and Search">
      {/* Top Row: Search Box + Type Filter Pills */}
      <div className="filter-top-row">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            aria-label="Search transactions"
            className="search-input"
            placeholder="Search by title, category, payment method, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Type Filter Pills */}
        <div className="type-filter-pills" role="group" aria-label="Filter by transaction type">
          <button
            type="button"
            className={`filter-pill ${typeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setTypeFilter('all')}
          >
            All Types
          </button>
          <button
            type="button"
            className={`filter-pill pill-expense ${
              typeFilter === 'expense' ? 'active' : ''
            }`}
            onClick={() => setTypeFilter('expense')}
          >
            Expenses
          </button>
          <button
            type="button"
            className={`filter-pill pill-income ${
              typeFilter === 'income' ? 'active' : ''
            }`}
            onClick={() => setTypeFilter('income')}
          >
            Income
          </button>
        </div>
      </div>

      {/* Bottom Row: Category Dropdown, Payment Method Dropdown, Sort Dropdown & Reset */}
      <div className="filter-bottom-row">
        <div className="filter-select-group">
          <Filter size={14} className="select-icon" />
          <select
            aria-label="Filter by Category"
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <optgroup label="Expense Categories">
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Income Categories">
              {INCOME_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="filter-select-group">
          <select
            aria-label="Filter by Payment Method"
            className="filter-select"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          >
            <option value="all">All Payment Modes</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-select-group">
          <ArrowUpDown size={14} className="select-icon" />
          <select
            aria-label="Sort Transactions"
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date-desc">Date: Newest First</option>
            <option value="date-asc">Date: Oldest First</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
            <option value="title-asc">Title: A to Z</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn-reset-filters"
            onClick={resetFilters}
          >
            <RotateCcw size={13} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
