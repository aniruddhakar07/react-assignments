import React from 'react';
import { Grid, Paper, Box, Typography, Stack, Chip, Tooltip } from '@mui/material';
import AttachMoneyRoundedIcon from '@mui/icons-material/AttachMoneyRounded';
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { formatCurrency } from '../utils/analytics';
import { STATUS_META } from '../data/mockOrders';

function TrendPill({ value }) {
  const isPositive = value >= 0;
  return (
    <Chip
      size="small"
      icon={
        isPositive ? (
          <TrendingUpRoundedIcon sx={{ fontSize: '15px !important', color: '#34d399 !important' }} />
        ) : (
          <TrendingDownRoundedIcon
            sx={{ fontSize: '15px !important', color: '#f87171 !important' }}
          />
        )
      }
      label={`${isPositive ? '+' : ''}${value}%`}
      sx={{
        height: 23,
        fontSize: '0.73rem',
        fontWeight: 700,
        backgroundColor: isPositive
          ? 'rgba(16, 185, 129, 0.14)'
          : 'rgba(239, 68, 68, 0.14)',
        color: isPositive ? '#34d399' : '#f87171',
        border: isPositive
          ? '1px solid rgba(16, 185, 129, 0.32)'
          : '1px solid rgba(239, 68, 68, 0.32)',
      }}
    />
  );
}

export default function KpiWidgetsGrid({ kpis, trendSeries }) {
  const sparkData =
    trendSeries.length > 1
      ? trendSeries.slice(-10)
      : trendSeries.length === 1
      ? [
          { revenue: 0, salesUnits: 0, ordersCount: 0 },
          trendSeries[0],
        ]
      : [
          { revenue: 0, salesUnits: 0, ordersCount: 0 },
          { revenue: 0, salesUnits: 0, ordersCount: 0 },
        ];

  const totalOrders = Math.max(1, kpis.totalOrdersCount);

  const cards = [
    {
      id: 'revenue',
      title: 'Revenue',
      primaryValue: formatCurrency(kpis.totalRevenue),
      trend: kpis.revenueGrowth,
      subtitleLabel: 'Gross Order Volume',
      subtitleValue: formatCurrency(kpis.grossOrderVolume),
      accentColor: '#6366f1',
      gradientId: 'revSparkGrad',
      sparkKey: 'revenue',
      icon: <AttachMoneyRoundedIcon sx={{ fontSize: 24, color: '#818cf8' }} />,
      iconBg: 'rgba(99, 102, 241, 0.16)',
      iconBorder: 'rgba(99, 102, 241, 0.35)',
    },
    {
      id: 'sales',
      title: 'Sales',
      primaryValue: `${kpis.totalSalesUnits.toLocaleString()} Units`,
      trend: kpis.salesGrowth,
      subtitleLabel: 'Avg. Order Value (AOV)',
      subtitleValue: formatCurrency(kpis.avgOrderValue),
      accentColor: '#06b6d4',
      gradientId: 'salesSparkGrad',
      sparkKey: 'salesUnits',
      icon: <ShoppingBagRoundedIcon sx={{ fontSize: 22, color: '#22d3ee' }} />,
      iconBg: 'rgba(6, 182, 212, 0.16)',
      iconBorder: 'rgba(6, 182, 212, 0.35)',
    },
    {
      id: 'orders',
      title: 'Orders',
      primaryValue: kpis.totalOrdersCount.toLocaleString(),
      badgeText: `${kpis.completionRate}% Completed`,
      subtitleLabel: 'Fulfilled / Active Queue',
      subtitleValue: `${kpis.completedCount} Done · ${kpis.processingCount + kpis.pendingCount} Open`,
      accentColor: '#10b981',
      gradientId: 'ordersSparkGrad',
      sparkKey: 'ordersCount',
      icon: <ReceiptLongRoundedIcon sx={{ fontSize: 22, color: '#34d399' }} />,
      iconBg: 'rgba(16, 185, 129, 0.16)',
      iconBorder: 'rgba(16, 185, 129, 0.35)',
      showStatusBar: true,
    },
    {
      id: 'customers',
      title: 'Customers',
      primaryValue: kpis.uniqueCustomersCount.toLocaleString(),
      badgeText: `${kpis.repeatCustomerRate}% Returning`,
      subtitleLabel: 'Avg. Revenue / Customer',
      subtitleValue: formatCurrency(kpis.revenuePerCustomer),
      accentColor: '#a855f7',
      gradientId: 'custSparkGrad',
      sparkKey: 'revenue',
      icon: <PeopleAltRoundedIcon sx={{ fontSize: 22, color: '#c084fc' }} />,
      iconBg: 'rgba(168, 85, 247, 0.16)',
      iconBorder: 'rgba(168, 85, 247, 0.35)',
    },
  ];

  return (
    <Grid container spacing={2.5} sx={{ mb: 3 }}>
      {cards.map((card) => (
        <Grid item xs={12} sm={6} lg={3} key={card.id}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 3.5,
              background:
                'linear-gradient(145deg, rgba(17, 24, 39, 0.96) 0%, rgba(15, 23, 42, 0.92) 100%)',
              border: '1px solid rgba(148, 163, 184, 0.14)',
              transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
              '&:hover': {
                transform: 'translateY(-3px)',
                borderColor: card.iconBorder,
                boxShadow: `0 14px 30px -10px rgba(0, 0, 0, 0.65), 0 0 20px -8px ${card.accentColor}`,
              },
            }}
          >
            {/* Top Accent Line */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: `linear-gradient(90deg, ${card.accentColor}, transparent)`,
              }}
            />

            {/* Header Row: Widget Title & Icon */}
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              sx={{ mb: 1.75 }}
            >
              <Box>
                <Typography
                  variant="overline"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    fontSize: '0.72rem',
                    lineHeight: 1.2,
                    display: 'block',
                  }}
                >
                  {card.title}
                </Typography>
                <Typography
                  variant="h4"
                  className="mono-font"
                  sx={{
                    mt: 0.5,
                    fontSize: { xs: '1.55rem', xl: '1.7rem' },
                    fontWeight: 800,
                    color: '#f8fafc',
                  }}
                >
                  {card.primaryValue}
                </Typography>
              </Box>

              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                  backgroundColor: card.iconBg,
                  border: `1px solid ${card.iconBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {card.icon}
              </Box>
            </Stack>

            {/* Middle Row: Growth Badge or Metric Pill + Mini Sparkline */}
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={1.5}
              sx={{ mb: 1.75, minHeight: 38 }}
            >
              {typeof card.trend === 'number' ? (
                <TrendPill value={card.trend} />
              ) : (
                <Chip
                  size="small"
                  label={card.badgeText}
                  sx={{
                    height: 23,
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    backgroundColor: card.iconBg,
                    color: '#e2e8f0',
                    border: `1px solid ${card.iconBorder}`,
                  }}
                />
              )}

              {/* Mini Recharts Sparkline */}
              <Box sx={{ width: 96, height: 36 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparkData}>
                    <defs>
                      <linearGradient id={card.gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={card.accentColor} stopOpacity={0.45} />
                        <stop offset="95%" stopColor={card.accentColor} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey={card.sparkKey}
                      stroke={card.accentColor}
                      strokeWidth={2}
                      fillOpacity={1}
                      fill={`url(#${card.gradientId})`}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </Stack>

            {/* Optional Multi-Segment Colored Status Bar for Orders Widget */}
            {card.showStatusBar && (
              <Tooltip
                title={`Completed: ${kpis.completedCount} | Processing: ${kpis.processingCount} | Pending: ${kpis.pendingCount} | Cancelled: ${kpis.cancelledCount}`}
                arrow
              >
                <Box
                  sx={{
                    display: 'flex',
                    height: 6,
                    borderRadius: 999,
                    overflow: 'hidden',
                    backgroundColor: 'rgba(30, 41, 59, 0.8)',
                    mb: 1.5,
                    gap: '2px',
                  }}
                >
                  <Box
                    sx={{
                      width: `${(kpis.completedCount / totalOrders) * 100}%`,
                      backgroundColor: STATUS_META.Completed.color,
                    }}
                  />
                  <Box
                    sx={{
                      width: `${(kpis.processingCount / totalOrders) * 100}%`,
                      backgroundColor: STATUS_META.Processing.color,
                    }}
                  />
                  <Box
                    sx={{
                      width: `${(kpis.pendingCount / totalOrders) * 100}%`,
                      backgroundColor: STATUS_META.Pending.color,
                    }}
                  />
                  <Box
                    sx={{
                      width: `${(kpis.cancelledCount / totalOrders) * 100}%`,
                      backgroundColor: STATUS_META.Cancelled.color,
                    }}
                  />
                </Box>
              </Tooltip>
            )}

            {/* Footer Subtitle Row */}
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                pt: 1.25,
                borderTop: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                {card.subtitleLabel}
              </Typography>
              <Typography
                variant="caption"
                className="mono-font"
                sx={{ color: '#e2e8f0', fontWeight: 700 }}
              >
                {card.subtitleValue}
              </Typography>
            </Stack>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}
