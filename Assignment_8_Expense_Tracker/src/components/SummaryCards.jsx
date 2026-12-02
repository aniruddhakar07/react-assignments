import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Target,
  SlidersHorizontal,
  Flame,
  PiggyBank,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { formatCurrency, formatMonthLabel } from '../utils/formatters';

export default function SummaryCards({ onOpenBudgetModal }) {
  const { summaryMetrics, currency, selectedMonth } = useExpenses();

  const {
    totalIncome,
    totalExpense,
    netBalance,
    savingsRate,
    effectiveBudget,
    budgetUsedPercent,
    dailyAverageExpense,
    incomeCount,
    expenseCount,
  } = summaryMetrics;

  const periodLabel = formatMonthLabel(selectedMonth);

  const budgetState =
    budgetUsedPercent >= 100
      ? 'danger'
      : budgetUsedPercent >= 75
      ? 'warning'
      : 'safe';

  return (
    <section className="summary-section" aria-label="Monthly Financial Summary">
      <div className="section-banner">
        <div className="banner-left">
          <span className="eyebrow-tag">MONTHLY SUMMARY</span>
          <h2>{periodLabel} Overview</h2>
        </div>
        <div className="banner-right">
          <span className="daily-burn-pill">
            <Flame size={14} className="text-warning" />
            Daily Avg Spend:{' '}
            <strong>{formatCurrency(dailyAverageExpense, currency.symbol)}/day</strong>
          </span>
        </div>
      </div>

      <div className="summary-grid">
        {/* Card 1: Net Balance / Savings */}
        <article className="kpi-card kpi-balance">
          <div className="kpi-top">
            <span className="kpi-label">Net Balance & Savings</span>
            <div className="kpi-icon-box icon-indigo">
              <Scale size={20} />
            </div>
          </div>
          <div
            className={`kpi-value ${
              netBalance >= 0 ? 'value-positive' : 'value-negative'
            }`}
          >
            {netBalance >= 0 ? '+' : ''}
            {formatCurrency(netBalance, currency.symbol)}
          </div>
          <div className="kpi-footer">
            <span
              className={`kpi-badge ${
                savingsRate >= 20
                  ? 'badge-emerald'
                  : savingsRate >= 0
                  ? 'badge-amber'
                  : 'badge-rose'
              }`}
            >
              <PiggyBank size={13} />
              {savingsRate}% Savings Rate
            </span>
            <span className="kpi-meta">{periodLabel}</span>
          </div>
        </article>

        {/* Card 2: Total Income */}
        <article className="kpi-card kpi-income">
          <div className="kpi-top">
            <span className="kpi-label">Total Income</span>
            <div className="kpi-icon-box icon-emerald">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="kpi-value text-emerald">
            +{formatCurrency(totalIncome, currency.symbol)}
          </div>
          <div className="kpi-footer">
            <span className="kpi-badge badge-emerald">
              {incomeCount} {incomeCount === 1 ? 'Deposit' : 'Deposits'}
            </span>
            <span className="kpi-meta">Inflow</span>
          </div>
        </article>

        {/* Card 3: Total Expenses */}
        <article className="kpi-card kpi-expense">
          <div className="kpi-top">
            <span className="kpi-label">Total Expenses</span>
            <div className="kpi-icon-box icon-rose">
              <TrendingDown size={20} />
            </div>
          </div>
          <div className="kpi-value text-rose">
            -{formatCurrency(totalExpense, currency.symbol)}
          </div>
          <div className="kpi-footer">
            <span className="kpi-badge badge-rose">
              {expenseCount} {expenseCount === 1 ? 'Expense' : 'Expenses'}
            </span>
            <span className="kpi-meta">
              Avg {formatCurrency(dailyAverageExpense, currency.symbol)}/day
            </span>
          </div>
        </article>

        {/* Card 4: Monthly Budget Tracker */}
        <article className="kpi-card kpi-budget">
          <div className="kpi-top">
            <span className="kpi-label">Budget Utilization</span>
            <button
              type="button"
              className="budget-edit-trigger"
              onClick={onOpenBudgetModal}
              title="Edit Monthly Budget Target"
            >
              <SlidersHorizontal size={14} />
              <span>Edit</span>
            </button>
          </div>
          <div className="budget-numbers-row">
            <span className="kpi-value">{budgetUsedPercent}%</span>
            <span className="budget-cap-text">
              of {formatCurrency(effectiveBudget, currency.symbol)}
            </span>
          </div>
          <div className="budget-progress-track">
            <div
              className={`budget-progress-fill fill-${budgetState}`}
              style={{ width: `${Math.min(100, budgetUsedPercent)}%` }}
            />
          </div>
          <div className="kpi-footer">
            <span
              className={`kpi-badge ${
                budgetState === 'danger'
                  ? 'badge-rose'
                  : budgetState === 'warning'
                  ? 'badge-amber'
                  : 'badge-emerald'
              }`}
            >
              <Target size={12} />
              {budgetState === 'danger'
                ? 'Budget Exceeded'
                : budgetState === 'warning'
                ? 'Approaching Cap'
                : 'Within Safe Limit'}
            </span>
            <span className="kpi-meta">
              {effectiveBudget - totalExpense >= 0
                ? `${formatCurrency(effectiveBudget - totalExpense, currency.symbol)} left`
                : `${formatCurrency(totalExpense - effectiveBudget, currency.symbol)} over`}
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}
