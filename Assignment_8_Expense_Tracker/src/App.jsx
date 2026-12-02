import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  Undo2,
  X,
  LayoutDashboard,
  PieChart,
  ListFilter,
} from 'lucide-react';
import { ExpenseProvider, useExpenses } from './context/ExpenseContext';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import AnalyticsCharts from './components/AnalyticsCharts';
import FilterBar from './components/FilterBar';
import TransactionList from './components/TransactionList';
import BudgetModal from './components/BudgetModal';

function ExpenseTrackerWorkspace() {
  const { toast, setToast, undoLastDelete } = useExpenses();
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'analytics' | 'ledger'

  return (
    <div className="app-layout">
      {/* Top Sticky Navbar */}
      <Header onOpenBudgetModal={() => setIsBudgetModalOpen(true)} />

      {/* Main Content Container */}
      <main className="content-wrapper">
        {/* Monthly Summary KPI Cards */}
        <SummaryCards onOpenBudgetModal={() => setIsBudgetModalOpen(true)} />

        {/* View Mode Switcher Bar */}
        <div className="workspace-tabs-bar" role="tablist" aria-label="Workspace View Mode">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dashboard'}
            className={`workspace-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={16} />
            <span>Unified Dashboard</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'analytics'}
            className={`workspace-tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <PieChart size={16} />
            <span>Interactive Charts (3)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ledger'}
            className={`workspace-tab ${activeTab === 'ledger' ? 'active' : ''}`}
            onClick={() => setActiveTab('ledger')}
          >
            <ListFilter size={16} />
            <span>Transactions & Filters</span>
          </button>
        </div>

        {/* Interactive Recharts Suite (Pie, Bar, Line) */}
        {(activeTab === 'dashboard' || activeTab === 'analytics') && (
          <AnalyticsCharts />
        )}

        {/* Two-Column Split: Controlled Entry Form (Left) + Filter Bar & Transactions List (Right) */}
        {(activeTab === 'dashboard' || activeTab === 'ledger') && (
          <section className="workspace-split-grid" aria-label="Transaction Management">
            <div className="split-left-col">
              <TransactionForm />
            </div>
            <div className="split-right-col">
              <FilterBar />
              <TransactionList />
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>
          <strong>FinPulse Pro</strong> — Assignment 8: Expense Tracker SPA • Built with React 19, Recharts & LocalStorage Persistence
        </p>
      </footer>

      {/* Monthly Budget Configuration Modal */}
      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
      />

      {/* Interactive Toast & 1-Click Undo Notification */}
      {toast && (
        <div className={`toast-banner toast-${toast.type}`} role="status">
          <div className="toast-icon">
            {toast.type === 'warning' ? (
              <AlertTriangle size={18} />
            ) : toast.type === 'info' ? (
              <Info size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
          </div>
          <span className="toast-message">{toast.message}</span>
          {toast.undoItem && (
            <button
              type="button"
              className="toast-undo-btn"
              onClick={undoLastDelete}
            >
              <Undo2 size={14} />
              <span>Undo</span>
            </button>
          )}
          <button
            type="button"
            className="toast-close-btn"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ExpenseProvider>
      <ExpenseTrackerWorkspace />
    </ExpenseProvider>
  );
}
