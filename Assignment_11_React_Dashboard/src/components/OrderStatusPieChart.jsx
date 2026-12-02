import React, { useState } from 'react';
import { Paper, Box, Typography, Stack, Grid, Tooltip as MuiTooltip } from '@mui/material';
import DonutLargeRoundedIcon from '@mui/icons-material/DonutLargeRounded';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { buildStatusDistribution, formatCurrency } from '../utils/analytics';
import { StatusDot } from './StatusIndicator';

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        backgroundColor: 'rgba(9, 13, 22, 0.96)',
        border: `1px solid ${data.color}`,
        boxShadow: '0 12px 24px rgba(0, 0, 0, 0.75)',
        minWidth: 185,
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
        <StatusDot status={data.name} size={9} />
        <Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: data.lightColor }}>
          {data.name}
        </Typography>
      </Stack>

      <Stack spacing={0.4}>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            Orders:
          </Typography>
          <Typography
            variant="caption"
            className="mono-font"
            sx={{ color: '#f8fafc', fontWeight: 700 }}
          >
            {data.value} ({data.percentage}%)
          </Typography>
        </Stack>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            Volume:
          </Typography>
          <Typography
            variant="caption"
            className="mono-font"
            sx={{ color: '#f8fafc', fontWeight: 700 }}
          >
            {formatCurrency(data.revenue)}
          </Typography>
        </Stack>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            Units:
          </Typography>
          <Typography
            variant="caption"
            className="mono-font"
            sx={{ color: '#cbd5e1', fontWeight: 600 }}
          >
            {data.units} units
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
}

export default function OrderStatusPieChart({
  filteredOrders,
  activeStatusFilter,
  onSelectStatusFilter,
}) {
  const [hoveredStatus, setHoveredStatus] = useState(null);
  const distribution = buildStatusDistribution(filteredOrders);
  const nonZeroSlices = distribution.filter((d) => d.value > 0);
  const totalOrders = filteredOrders.length;

  const focusedItem = hoveredStatus
    ? distribution.find((d) => d.name === hoveredStatus)
    : null;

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
        justifyContent: 'space-between',
      }}
    >
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Stack direction="row" spacing={1.2} alignItems="center">
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              backgroundColor: 'rgba(16, 185, 129, 0.16)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DonutLargeRoundedIcon sx={{ color: '#34d399', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontSize: '1.02rem', fontWeight: 700 }}>
              Order Status (Pie Chart)
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Click any slice or status card to filter by state
            </Typography>
          </Box>
        </Stack>
      </Stack>

      {/* Pie Chart Container with Center KPI Overlay */}
      <Box sx={{ position: 'relative', width: '100%', height: 230, my: 0.5 }}>
        {totalOrders === 0 ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'text.secondary',
            }}
          >
            <Typography variant="body2">No orders in current filter</Typography>
          </Box>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZeroSlices}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="rgba(15, 23, 42, 0.9)"
                  strokeWidth={2}
                  onMouseEnter={(_, idx) => setHoveredStatus(nonZeroSlices[idx]?.name)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  onClick={(entry) => {
                    if (entry && entry.name && onSelectStatusFilter) {
                      onSelectStatusFilter(
                        activeStatusFilter === entry.name ? 'ALL' : entry.name
                      );
                    }
                  }}
                  style={{ cursor: 'pointer', outline: 'none' }}
                >
                  {nonZeroSlices.map((entry) => {
                    const isDimmed =
                      hoveredStatus && hoveredStatus !== entry.name;
                    return (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        fillOpacity={isDimmed ? 0.45 : 1}
                        stroke={
                          hoveredStatus === entry.name ? '#ffffff' : 'rgba(15, 23, 42, 0.9)'
                        }
                        strokeWidth={hoveredStatus === entry.name ? 2.5 : 2}
                      />
                    );
                  })}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Donut Readout */}
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <Typography
                variant="h5"
                className="mono-font"
                sx={{
                  fontWeight: 800,
                  color: focusedItem ? focusedItem.lightColor : '#f8fafc',
                  lineHeight: 1.1,
                }}
              >
                {focusedItem ? `${focusedItem.percentage}%` : totalOrders}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                  display: 'block',
                  mt: 0.25,
                }}
              >
                {focusedItem ? focusedItem.name : 'Total Orders'}
              </Typography>
            </Box>
          </>
        )}
      </Box>

      {/* 4 Colored Status Indicator Breakdown Cards */}
      <Grid container spacing={1.2}>
        {distribution.map((item) => {
          const isSelected = activeStatusFilter === item.name;
          return (
            <Grid item xs={6} key={item.name}>
              <MuiTooltip title={item.description} arrow placement="top">
                <Box
                  onClick={() =>
                    onSelectStatusFilter &&
                    onSelectStatusFilter(isSelected ? 'ALL' : item.name)
                  }
                  onMouseEnter={() => setHoveredStatus(item.name)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  sx={{
                    cursor: 'pointer',
                    p: 1.25,
                    borderRadius: 2.5,
                    backgroundColor: isSelected ? item.bg : 'rgba(15, 23, 42, 0.65)',
                    border: isSelected
                      ? `1px solid ${item.color}`
                      : '1px solid rgba(148, 163, 184, 0.14)',
                    transition: 'all 0.18s ease',
                    '&:hover': {
                      borderColor: item.color,
                      backgroundColor: item.bg,
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 0.5 }}
                  >
                    <Stack direction="row" spacing={0.85} alignItems="center">
                      <StatusDot status={item.name} size={8.5} />
                      <Typography
                        sx={{
                          fontSize: '0.77rem',
                          fontWeight: 700,
                          color: item.lightColor,
                        }}
                      >
                        {item.name}
                      </Typography>
                    </Stack>
                    <Typography
                      className="mono-font"
                      sx={{
                        fontSize: '0.73rem',
                        fontWeight: 700,
                        color: '#e2e8f0',
                      }}
                    >
                      {item.percentage}%
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary', fontSize: '0.7rem' }}
                    >
                      {item.value} {item.value === 1 ? 'order' : 'orders'}
                    </Typography>
                    <Typography
                      variant="caption"
                      className="mono-font"
                      sx={{ color: '#cbd5e1', fontWeight: 600, fontSize: '0.71rem' }}
                    >
                      {formatCurrency(item.revenue)}
                    </Typography>
                  </Stack>
                </Box>
              </MuiTooltip>
            </Grid>
          );
        })}
      </Grid>
    </Paper>
  );
}
