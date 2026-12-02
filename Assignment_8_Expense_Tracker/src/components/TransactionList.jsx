import React, { useState } from 'react';
import {
  Utensils,
  Home,
  Car,
  Laptop,
  ShoppingBag,
  Zap,
  HeartPulse,
  Film,
  GraduationCap,
  Briefcase,
  Code,
  TrendingUp,
  Award,
  Coins,
  CreditCard,
  Edit2,
  Trash2,
  Calendar,
  FileSpreadsheet,
  Inbox,
  RotateCcw,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { CATEGORY_MAP } from '../data/seedTransactions';
import {
  formatCurrency,
  formatDate,
  formatMonthLabel,
} from '../utils/formatters';

const ICON_COMPONENTS = {
  Utensils,
  Home,
  Car,
  Laptop,
  ShoppingBag,
  Zap,
  HeartPulse,
  Film,
  GraduationCap,
  Briefcase,
  Code,
  TrendingUp,
  Award,
  Coins,
};

export default function TransactionList() {
  const {
    filteredTransactions,
    periodTransactions,
    selectedMonth,
    currency,
    editingTransaction,
    setEditingTransaction,
    deleteTransaction,
    resetFilters,
    resetToDemoData,
    clearAllTransactions,
    handleExportCSV,
  } = useExpenses();

  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const periodLabel = formatMonthLabel(selectedMonth);

  const handleEditClick = (txn) => {
    setEditingTransaction(txn);
    // Smooth scroll to top/form on smaller screens
    if (window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="transactions-panel glass-card">
      {/* Panel Header */}
      <div className="txn-list-header">
        <div>
          <h3>Transactions Ledger</h3>
          <p>
            Showing <strong>{filteredTransactions.length}</strong> of{' '}
            <strong>{periodTransactions.length}</strong> entries in {periodLabel}
          </p>
        </div>

        <div className="txn-list-actions">
          {filteredTransactions.length > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={handleExportCSV}
              title="Export visible transactions to CSV"
            >
              <FileSpreadsheet size={15} />
              <span>Export CSV</span>
            </button>
          )}

          {periodTransactions.length > 0 && (
            confirmClearAll ? (
              <div className="confirm-clear-inline">
                <span>Clear all?</span>
                <button
                  type="button"
                  className="btn-confirm-yes"
                  onClick={() => {
                    clearAllTransactions();
                    setConfirmClearAll(false);
                  }}
                >
                  Yes, Clear
                </button>
                <button
                  type="button"
                  className="btn-confirm-no"
                  onClick={() => setConfirmClearAll(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-sm btn-danger-ghost"
                onClick={() => setConfirmClearAll(true)}
                title="Remove all transactions"
              >
                <Trash2 size={14} />
                <span>Clear All</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredTransactions.length === 0 ? (
        <div className="empty-ledger-state">
          <div className="empty-icon-circle">
            <Inbox size={32} />
          </div>
          <h4>
            {periodTransactions.length > 0
              ? 'No matching transactions found'
              : 'No transactions added yet'}
          </h4>
          <p>
            {periodTransactions.length > 0
              ? 'Try clearing your search query or adjusting the category and type filters.'
              : `Use the Add Transaction form on the left to record your own income and expenses for ${periodLabel}.`}
          </p>
          {periodTransactions.length > 0 && (
            <div className="empty-state-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={resetFilters}
              >
                <RotateCcw size={15} />
                <span>Reset Active Filters</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Transaction Items List */
        <div className="txn-items-container" role="list">
          {filteredTransactions.map((txn) => {
            const catMeta = CATEGORY_MAP[txn.category] || {
              color: '#6366f1',
              bg: 'rgba(99, 102, 241, 0.16)',
              icon: 'Coins',
            };
            const IconComp = ICON_COMPONENTS[catMeta.icon] || Coins;
            const isEditing = editingTransaction?.id === txn.id;

            return (
              <div
                key={txn.id}
                role="listitem"
                className={`txn-row ${isEditing ? 'txn-row-editing' : ''}`}
              >
                {/* Left: Category Icon + Details */}
                <div className="txn-row-left">
                  <div
                    className="txn-cat-avatar"
                    style={{
                      backgroundColor: catMeta.bg,
                      color: catMeta.color,
                    }}
                  >
                    <IconComp size={19} />
                  </div>

                  <div className="txn-info">
                    <div className="txn-title-line">
                      <span className="txn-title">{txn.title}</span>
                      {isEditing && (
                        <span className="editing-badge">Editing</span>
                      )}
                    </div>

                    <div className="txn-meta-pills">
                      <span
                        className="cat-tag"
                        style={{
                          backgroundColor: catMeta.bg,
                          color: catMeta.color,
                        }}
                      >
                        {txn.category}
                      </span>

                      <span className="meta-tag">
                        <Calendar size={12} />
                        {formatDate(txn.date)}
                      </span>

                      <span className="meta-tag">
                        <CreditCard size={12} />
                        {txn.paymentMethod || 'UPI'}
                      </span>
                    </div>

                    {txn.notes && <p className="txn-notes">{txn.notes}</p>}
                  </div>
                </div>

                {/* Right: Amount + Edit/Delete Controls */}
                <div className="txn-row-right">
                  <div
                    className={`txn-amount ${
                      txn.type === 'income' ? 'amount-income' : 'amount-expense'
                    }`}
                  >
                    {txn.type === 'income' ? '+' : '-'}
                    {formatCurrency(txn.amount, currency.symbol)}
                  </div>

                  <div className="txn-row-actions">
                    <button
                      type="button"
                      className="row-action-btn edit-btn"
                      onClick={() => handleEditClick(txn)}
                      title="Edit transaction"
                      aria-label={`Edit ${txn.title}`}
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="row-action-btn delete-btn"
                      onClick={() => deleteTransaction(txn.id)}
                      title="Delete transaction"
                      aria-label={`Delete ${txn.title}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
