import React from 'react';
import { Paper, Box, Typography, Stack, Grid, LinearProgress, Chip } from '@mui/material';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import { buildCategoryBreakdown, formatCurrency } from '../utils/analytics';

export default function CategoryPerformanceBar({
  filteredOrders,
  activeCategory,
  onSelectCategory,
}) {
  const breakdown = buildCategoryBreakdown(filteredOrders);

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 2.5 },
        mb: 3,
        borderRadius: 3.5,
        background:
          'linear-gradient(160deg, rgba(17, 24, 39, 0.94) 0%, rgba(15, 23, 42, 0.9) 100%)',
        border: '1px solid rgba(148, 163, 184, 0.14)',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1}
        sx={{ mb: 2 }}
      >
        <Stack direction="row" spacing={1.2} alignItems="center">
          <CategoryRoundedIcon sx={{ color: '#22d3ee', fontSize: 20 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
            Category Revenue & Sales Breakdown
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            (Click a category card to filter)
          </Typography>
        </Stack>

        {activeCategory !== 'ALL' && (
          <Chip
            size="small"
            label={`Filtered: ${activeCategory} (Click to Clear)`}
            onClick={() => onSelectCategory('ALL')}
            sx={{
              height: 23,
              fontSize: '0.73rem',
              fontWeight: 700,
              backgroundColor: 'rgba(6, 182, 212, 0.16)',
              color: '#67e8f9',
              border: '1px solid rgba(6, 182, 212, 0.35)',
            }}
          />
        )}
      </Stack>

      <Grid container spacing={1.75}>
        {breakdown.map((item) => {
          const isSelected = activeCategory === item.category;
          return (
            <Grid item xs={12} sm={6} md={4} lg={2} key={item.category}>
              <Box
                onClick={() =>
                  onSelectCategory(isSelected ? 'ALL' : item.category)
                }
                sx={{
                  cursor: 'pointer',
                  p: 1.5,
                  borderRadius: 2.5,
                  backgroundColor: isSelected
                    ? 'rgba(99, 102, 241, 0.15)'
                    : 'rgba(15, 23, 42, 0.65)',
                  border: isSelected
                    ? `1px solid ${item.color}`
                    : '1px solid rgba(148, 163, 184, 0.12)',
                  transition: 'all 0.18s ease',
                  '&:hover': {
                    borderColor: item.color,
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 0.75 }}
                >
                  <Stack direction="row" spacing={0.8} alignItems="center" sx={{ minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: item.color,
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      noWrap
                      sx={{
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        color: '#e2e8f0',
                      }}
                    >
                      {item.category}
                    </Typography>
                  </Stack>
                </Stack>

                <Typography
                  className="mono-font"
                  sx={{
                    fontSize: '0.95rem',
                    fontWeight: 800,
                    color: '#f8fafc',
                    mb: 0.75,
                  }}
                >
                  {formatCurrency(item.revenue)}
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, item.share)}
                  sx={{
                    height: 5,
                    borderRadius: 999,
                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                    mb: 0.75,
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: item.color,
                      borderRadius: 999,
                    },
                  }}
                />

                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.69rem' }}>
                    {item.ordersCount} orders · {item.units}u
                  </Typography>
                  <Typography
                    variant="caption"
                    className="mono-font"
                    sx={{ color: item.color, fontWeight: 700, fontSize: '0.7rem' }}
                  >
                    {item.share}%
                  </Typography>
                </Stack>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Paper>
  );
}
