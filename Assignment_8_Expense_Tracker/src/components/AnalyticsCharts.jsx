import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
  ReferenceLine,
} from 'recharts';
import {
  PieChart as PieIcon,
  BarChart3,
  Activity,
  Filter,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import {
  buildCategoryPieData,
  buildMonthlyComparisonData,
  buildWeeklyComparisonData,
  buildDailyExpenseTrendData,
  formatCurrency,
  formatCompactCurrency,
  formatMonthLabel,
} from '../utils/formatters';

/* Custom Tooltips for Recharts */
function CategoryTooltip({ active, payload, symbol }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title-row">
        <span
          className="tooltip-dot"
          style={{ backgroundColor: data.color }}
        />
        <strong>{data.name}</strong>
      </div>
      <div className="tooltip-metric">
        <span>Total Spent:</span>
        <strong>{formatCurrency(data.value, symbol)}</strong>
      </div>
      <div className="tooltip-metric">
        <span>Share of Spend:</span>
        <strong>{data.percentage}%</strong>
      </div>
      <div className="tooltip-metric">
        <span>Transactions:</span>
        <span>{data.count} items</span>
      </div>
    </div>
  );
}

function BarComparisonTooltip({ active, payload, label, symbol }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload || {};
  const net = (row.Income || 0) - (row.Expense || 0);

  return (
    <div className="chart-tooltip">
      <div className="tooltip-header">{label}</div>
      <div className="tooltip-metric text-emerald">
        <span>Income:</span>
        <strong>+{formatCurrency(row.Income || 0, symbol)}</strong>
      </div>
      <div className="tooltip-metric text-rose">
        <span>Expense:</span>
        <strong>-{formatCurrency(row.Expense || 0, symbol)}</strong>
      </div>
      <div className="tooltip-divider" />
      <div className="tooltip-metric">
        <span>Net Cashflow:</span>
        <strong className={net >= 0 ? 'text-emerald' : 'text-rose'}>
          {net >= 0 ? '+' : ''}
          {formatCurrency(net, symbol)}
        </strong>
      </div>
    </div>
  );
}

function DailyTrendTooltip({ active, payload, symbol }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-header">{data.dayLabel} ({data.date})</div>
      <div className="tooltip-metric text-rose">
        <span>Daily Expense:</span>
        <strong>{formatCurrency(data.Expense, symbol)}</strong>
      </div>
      {data.Income > 0 && (
        <div className="tooltip-metric text-emerald">
          <span>Daily Income:</span>
          <strong>+{formatCurrency(data.Income, symbol)}</strong>
        </div>
      )}
      {data.topItem && (
        <div className="tooltip-subnote">
          Top item: <em>{data.topItem}</em> ({formatCurrency(data.topAmount, symbol)})
        </div>
      )}
    </div>
  );
}

export default function AnalyticsCharts() {
  const {
     transactions,
    periodTransactions,
    selectedMonth,
    currency,
    categoryFilter,
    setCategoryFilter,
    summaryMetrics,
  } = useExpenses();

  const [barViewMode, setBarViewMode] = useState('monthly'); // 'monthly' | 'weekly'

  // 1. Pie Chart Data: Expenses by Category for selected period
  const pieData = useMemo(
    () => buildCategoryPieData(periodTransactions),
    [periodTransactions]
  );

  // 2. Bar Chart Data: Monthly Income vs Expense OR Weekly Breakdown
  const monthlyBarData = useMemo(
    () => buildMonthlyComparisonData(transactions),
    [transactions]
  );
  const weeklyBarData = useMemo(
    () => (periodTransactions.length === 0 ? [] : buildWeeklyComparisonData(periodTransactions)),
    [periodTransactions]
  );
  const activeBarData = barViewMode === 'monthly' ? monthlyBarData : weeklyBarData;

  // 3. Line/Area Chart Data: Per-Day Expenses Trend
  const dailyTrendData = useMemo(
    () => buildDailyExpenseTrendData(periodTransactions),
    [periodTransactions]
  );

  const peakDay = useMemo(() => {
    if (!dailyTrendData.length) return null;
    return dailyTrendData.reduce(
      (max, d) => (d.Expense > max.Expense ? d : max),
      dailyTrendData[0]
    );
  }, [dailyTrendData]);

  const periodLabel = formatMonthLabel(selectedMonth);

  const handleCategoryClick = (catName) => {
    setCategoryFilter((prev) => (prev === catName ? 'all' : catName));
  };

  return (
    <section className="charts-section" aria-label="Interactive Financial Charts">
      <div className="charts-top-grid">
        {/* ==================== CHART 1: PIE CHART (EXPENSES BY CATEGORY) ==================== */}
        <article className="chart-card glass-card">
          <div className="chart-card-header">
            <div className="chart-title-group">
              <div className="chart-icon icon-rose">
                <PieIcon size={18} />
              </div>
              <div>
                <h3>Expenses by Category</h3>
                <p>Interactive breakdown for {periodLabel} (click category to filter)</p>
              </div>
            </div>
            {categoryFilter !== 'all' && (
              <button
                type="button"
                className="active-filter-chip"
                onClick={() => setCategoryFilter('all')}
              >
                <Filter size={12} /> {categoryFilter} ✕
              </button>
            )}
          </div>

          {pieData.length === 0 ? (
            <div className="chart-empty-state">
              <p>No expense records found for {periodLabel}.</p>
            </div>
          ) : (
            <div className="pie-layout">
              <div className="pie-canvas-wrap">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={96}
                      paddingAngle={3}
                      stroke="rgba(12, 16, 29, 0.8)"
                      strokeWidth={2}
                      onClick={(entry) => handleCategoryClick(entry.name)}
                      style={{ cursor: 'pointer' }}
                    >
                      {pieData.map((entry) => {
                        const isDimmed =
                          categoryFilter !== 'all' && categoryFilter !== entry.name;
                        return (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                            fillOpacity={isDimmed ? 0.3 : 1}
                          />
                        );
                      })}
                    </Pie>
                    <RechartsTooltip
                      content={<CategoryTooltip symbol={currency.symbol} />}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pie-center-label">
                  <span>Total Spend</span>
                  <strong>
                    {formatCompactCurrency(
                      summaryMetrics.totalExpense,
                      currency.symbol
                    )}
                  </strong>
                </div>
              </div>

              {/* Interactive Category Breakdown List */}
              <div className="pie-legend-list">
                {pieData.map((item) => {
                  const isSelected = categoryFilter === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`pie-legend-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleCategoryClick(item.name)}
                      title={`Click to filter transactions by ${item.name}`}
                    >
                      <div className="legend-left">
                        <span
                          className="legend-color-dot"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="legend-cat-name">{item.name}</span>
                      </div>
                      <div className="legend-right">
                        <span className="legend-amount">
                          {formatCurrency(item.value, currency.symbol)}
                        </span>
                        <span
                          className="legend-pct-badge"
                          style={{
                            backgroundColor: item.bg,
                            color: item.color,
                          }}
                        >
                          {item.percentage}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </article>

        {/* ==================== CHART 2: BAR CHART (INCOME VS EXPENSE) ==================== */}
        <article className="chart-card glass-card">
          <div className="chart-card-header">
            <div className="chart-title-group">
              <div className="chart-icon icon-emerald">
                <BarChart3 size={18} />
              </div>
              <div>
                <h3>Income vs. Expense Comparison</h3>
                <p>
                  {barViewMode === 'monthly'
                    ? 'Month-over-month cashflow comparison'
                    : `Weekly cashflow split (${periodLabel})`}
                </p>
              </div>
            </div>

            <div className="chart-mode-tabs">
              <button
                type="button"
                className={`mode-tab ${barViewMode === 'monthly' ? 'active' : ''}`}
                onClick={() => setBarViewMode('monthly')}
              >
                Monthly
              </button>
              <button
                type="button"
                className={`mode-tab ${barViewMode === 'weekly' ? 'active' : ''}`}
                onClick={() => setBarViewMode('weekly')}
              >
                Weekly
              </button>
            </div>
          </div>

          {activeBarData.length === 0 ? (
            <div className="chart-empty-state">
              <p>No income or expense data available to compare.</p>
            </div>
          ) : (
            <div className="bar-canvas-wrap">
              <ResponsiveContainer width="100%" height={275}>
                <BarChart
                  data={activeBarData}
                  margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
                  barGap={8}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255, 255, 255, 0.06)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    stroke="#94a3b8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) =>
                      formatCompactCurrency(val, currency.symbol)
                    }
                  />
                  <RechartsTooltip
                    cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                    content={<BarComparisonTooltip symbol={currency.symbol} />}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                    iconType="circle"
                  />
                  <Bar
                    dataKey="Income"
                    name="Income"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                  <Bar
                    dataKey="Expense"
                    name="Expense"
                    fill="#f43f5e"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </div>

      {/* ==================== CHART 3: LINE / AREA CHART (PER-DAY EXPENSES TREND) ==================== */}
      <article className="chart-card glass-card daily-trend-card">
        <div className="chart-card-header">
          <div className="chart-title-group">
            <div className="chart-icon icon-indigo">
              <Activity size={18} />
            </div>
            <div>
              <h3>Per-Day Expenses Trend & Velocity</h3>
              <p>
                Chronological daily spending trajectory for {periodLabel} with daily average benchmark
              </p>
            </div>
          </div>

          {peakDay && peakDay.Expense > 0 && (
            <div className="peak-day-badge">
              <span>Peak Spend Day:</span>
              <strong>
                {peakDay.dayLabel} ({formatCurrency(peakDay.Expense, currency.symbol)})
              </strong>
            </div>
          )}
        </div>

        {dailyTrendData.length === 0 ? (
          <div className="chart-empty-state">
            <p>No daily activity recorded for {periodLabel}.</p>
          </div>
        ) : (
          <div className="line-canvas-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart
                data={dailyTrendData}
                margin={{ top: 14, right: 20, left: 4, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255, 255, 255, 0.06)"
                  vertical={false}
                />
                <XAxis
                  dataKey="dayLabel"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) =>
                    formatCompactCurrency(val, currency.symbol)
                  }
                />
                <RechartsTooltip
                  content={<DailyTrendTooltip symbol={currency.symbol} />}
                />
                {summaryMetrics.dailyAverageExpense > 0 && (
                  <ReferenceLine
                    y={summaryMetrics.dailyAverageExpense}
                    stroke="#f59e0b"
                    strokeDasharray="5 5"
                    label={{
                      value: `Daily Avg: ${formatCompactCurrency(
                        summaryMetrics.dailyAverageExpense,
                        currency.symbol
                      )}`,
                      position: 'insideTopRight',
                      fill: '#fcd34d',
                      fontSize: 11,
                    }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="Expense"
                  name="Daily Expense"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#expenseGradient)"
                  activeDot={{
                    r: 6,
                    fill: '#8b5cf6',
                    stroke: '#f8fafc',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>
    </section>
  );
}
