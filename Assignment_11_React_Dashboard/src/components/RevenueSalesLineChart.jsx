import React, { useState } from 'react';
import {
  Paper,
  Box,
  Typography,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
} from '@mui/material';
import ShowChartRoundedIcon from '@mui/icons-material/ShowChartRounded';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { buildTrendSeries, formatCurrency } from '../utils/analytics';

function CustomTrendTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <Box
      sx={{
        p: 1.75,
        borderRadius: 2.5,
        backgroundColor: 'rgba(9, 13, 22, 0.96)',
        border: '1px solid rgba(99, 102, 241, 0.45)',
        boxShadow: '0 14px 28px rgba(0, 0, 0, 0.75)',
        minWidth: 205,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: '#94a3b8',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          display: 'block',
          mb: 1,
          pb: 0.75,
          borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
        }}
      >
        {label}
      </Typography>

      <Stack spacing={0.75}>
        {payload.map((entry) => {
          const isCurrency =
            entry.dataKey === 'revenue' ||
            entry.dataKey === 'grossRevenue' ||
            entry.dataKey === 'avgOrderValue';
          const formattedVal = isCurrency
            ? formatCurrency(entry.value)
            : `${entry.value.toLocaleString()} ${
                entry.dataKey === 'salesUnits' ? 'units' : 'orders'
              }`;

          return (
            <Stack
              key={entry.dataKey}
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={2}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <Box
                  sx={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    backgroundColor: entry.color,
                  }}
                />
                <Typography sx={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: 500 }}>
                  {entry.name}
                </Typography>
              </Stack>
              <Typography
                className="mono-font"
                sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc' }}
              >
                {formattedVal}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
}

export default function RevenueSalesLineChart({ filteredOrders }) {
  const [granularity, setGranularity] = useState('DAILY');
  const [metricMode, setMetricMode] = useState('DUAL');

  const series = buildTrendSeries(filteredOrders, granularity);

  const avgRevenuePerBucket =
    series.length > 0
      ? Math.round(series.reduce((sum, pt) => sum + pt.revenue, 0) / series.length)
      : 0;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 2.75 },
        height: '100%',
        borderRadius: 3.5,
        background:
          'linear-gradient(160deg, rgba(17, 24, 39, 0.96) 0%, rgba(15, 23, 42, 0.92) 100%)',
        border: '1px solid rgba(148, 163, 184, 0.14)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header Row */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                backgroundColor: 'rgba(99, 102, 241, 0.16)',
                border: '1px solid rgba(99, 102, 241, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShowChartRoundedIcon sx={{ color: '#818cf8', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontSize: '1.02rem', fontWeight: 700 }}>
                Revenue & Sales Trend (Line Chart)
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Time-series trajectory of recognized revenue ($), units sold, and order velocity
              </Typography>
            </Box>
          </Stack>
        </Box>

        {/* Controls: Metric Mode & Time Granularity */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <ToggleButtonGroup
            size="small"
            exclusive
            value={metricMode}
            onChange={(_, val) => val && setMetricMode(val)}
            sx={{
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              '& .MuiToggleButton-root': {
                py: 0.4,
                px: 1.2,
                fontSize: '0.73rem',
                fontWeight: 600,
                color: '#94a3b8',
                borderColor: 'rgba(148, 163, 184, 0.18)',
                '&.Mui-selected': {
                  backgroundColor: 'rgba(99, 102, 241, 0.22)',
                  color: '#c7d2fe',
                },
              },
            }}
          >
            <ToggleButton value="DUAL">Revenue + Sales</ToggleButton>
            <ToggleButton value="REVENUE">Revenue ($)</ToggleButton>
            <ToggleButton value="SALES">Units & Orders</ToggleButton>
          </ToggleButtonGroup>

          <ToggleButtonGroup
            size="small"
            exclusive
            value={granularity}
            onChange={(_, val) => val && setGranularity(val)}
            sx={{
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              '& .MuiToggleButton-root': {
                py: 0.4,
                px: 1.1,
                fontSize: '0.73rem',
                fontWeight: 600,
                color: '#94a3b8',
                borderColor: 'rgba(148, 163, 184, 0.18)',
                '&.Mui-selected': {
                  backgroundColor: 'rgba(6, 182, 212, 0.22)',
                  color: '#a5f3fc',
                },
              },
            }}
          >
            <ToggleButton value="DAILY">Daily</ToggleButton>
            <ToggleButton value="WEEKLY">Weekly</ToggleButton>
            <ToggleButton value="MONTHLY">Monthly</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      {/* Chart Body */}
      {series.length === 0 ? (
        <Box
          sx={{
            flex: 1,
            minHeight: 330,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'text.secondary',
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            No orders match the selected filter criteria
          </Typography>
          <Typography variant="caption">
            Try expanding the date range or resetting category/status filters.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ width: '100%', height: 340, flex: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={series}
              margin={{ top: 12, right: 18, left: 6, bottom: 6 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148, 163, 184, 0.1)"
                vertical={false}
              />
              <XAxis
                dataKey="dateLabel"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11.5 }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(148, 163, 184, 0.18)' }}
              />

              {/* Left Y-Axis: Currency or Units depending on mode */}
              <YAxis
                yAxisId="left"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11.5 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) =>
                  metricMode === 'SALES'
                    ? `${val}`
                    : val >= 1000
                    ? `$${(val / 1000).toFixed(1)}k`
                    : `$${val}`
                }
              />

              {/* Right Y-Axis for Dual Mode */}
              {metricMode === 'DUAL' && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748b"
                  tick={{ fill: '#22d3ee', fontSize: 11.5 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `${val} u`}
                />
              )}

              <Tooltip content={<CustomTrendTooltip />} />
              <Legend
                wrapperStyle={{
                  paddingTop: 12,
                  fontSize: '12.5px',
                  fontWeight: 600,
                }}
              />

              {metricMode !== 'SALES' && avgRevenuePerBucket > 0 && (
                <ReferenceLine
                  yAxisId="left"
                  y={avgRevenuePerBucket}
                  stroke="rgba(129, 140, 248, 0.35)"
                  strokeDasharray="4 4"
                />
              )}

              {/* Lines for DUAL mode */}
              {metricMode === 'DUAL' && (
                <>
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    name="Recognized Revenue ($)"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#0f172a' }}
                    activeDot={{ r: 6, stroke: '#c7d2fe', strokeWidth: 2 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="salesUnits"
                    name="Sales Volume (Units)"
                    stroke="#06b6d4"
                    strokeWidth={2.75}
                    dot={{ r: 3.5, fill: '#06b6d4', strokeWidth: 2, stroke: '#0f172a' }}
                    activeDot={{ r: 6, stroke: '#a5f3fc', strokeWidth: 2 }}
                  />
                </>
              )}

              {/* Lines for REVENUE mode */}
              {metricMode === 'REVENUE' && (
                <>
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    name="Net Recognized Revenue ($)"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#0f172a' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="grossRevenue"
                    name="Gross Order Volume ($)"
                    stroke="#6366f1"
                    strokeWidth={2.25}
                    strokeDasharray="5 4"
                    dot={{ r: 3, fill: '#6366f1' }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="avgOrderValue"
                    name="Avg Order Value ($)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#f59e0b' }}
                  />
                </>
              )}

              {/* Lines for SALES mode */}
              {metricMode === 'SALES' && (
                <>
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="salesUnits"
                    name="Units Sold"
                    stroke="#06b6d4"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#06b6d4', strokeWidth: 2, stroke: '#0f172a' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="ordersCount"
                    name="Total Orders"
                    stroke="#a855f7"
                    strokeWidth={2.75}
                    dot={{ r: 3.5, fill: '#a855f7', strokeWidth: 2, stroke: '#0f172a' }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="completedOrders"
                    name="Completed Orders"
                    stroke="#10b981"
                    strokeWidth={2.25}
                    dot={{ r: 3, fill: '#10b981' }}
                  />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </Box>
      )}

      {/* Footer Insight Strip */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        spacing={1}
        sx={{
          mt: 1.5,
          pt: 1.5,
          borderTop: '1px solid rgba(148, 163, 184, 0.1)',
        }}
      >
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          Data Points:{' '}
          <Box component="span" sx={{ color: '#e2e8f0', fontWeight: 700 }}>
            {series.length} {granularity.toLowerCase()} intervals
          </Box>
        </Typography>

        <Chip
          size="small"
          label={`Avg Period Revenue: ${formatCurrency(avgRevenuePerBucket)}`}
          sx={{
            height: 22,
            fontSize: '0.72rem',
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            color: '#a5b4fc',
            border: '1px solid rgba(99, 102, 241, 0.25)',
          }}
        />
      </Stack>
    </Paper>
  );
}
