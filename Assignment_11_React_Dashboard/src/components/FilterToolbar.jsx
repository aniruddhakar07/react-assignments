import React from 'react';
import {
  Paper,
  Box,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Button,
  Chip,
  Stack,
  Typography,
  IconButton,
  Divider,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import FilterAltOffRoundedIcon from '@mui/icons-material/FilterAltOffRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import {
  ORDER_CATEGORIES,
  ORDER_STATUSES,
  STATUS_META,
  CATEGORY_COLORS,
} from '../data/mockOrders';
import { DATE_PRESETS } from '../utils/analytics';
import { StatusDot } from './StatusIndicator';

export default function FilterToolbar({
  filters,
  onPresetChange,
  onDateChange,
  onCategoryChange,
  onStatusChange,
  onSearchChange,
  onResetFilters,
  statusCounts,
  totalMatchingCount,
}) {
  const { datePreset, startDate, endDate, category, status, searchQuery } = filters;

  const activeFiltersCount = [
    datePreset !== 'ALL',
    category !== 'ALL',
    status !== 'ALL',
    Boolean(searchQuery.trim()),
  ].filter(Boolean).length;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 2.5 },
        mb: 3,
        borderRadius: 3.5,
        background:
          'linear-gradient(180deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)',
        border: '1px solid rgba(148, 163, 184, 0.14)',
        boxShadow: '0 12px 32px -12px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Top Row: Title + Quick Date Range Presets + Reset */}
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', lg: 'center' }}
        spacing={1.5}
        sx={{ mb: 2.25 }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <TuneRoundedIcon sx={{ color: '#818cf8', fontSize: 20 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
            Multi-Dimensional Analytics Filters
          </Typography>
          {activeFiltersCount > 0 && (
            <Chip
              size="small"
              label={`${activeFiltersCount} Active`}
              sx={{
                height: 21,
                fontSize: '0.7rem',
                fontWeight: 700,
                backgroundColor: 'rgba(99, 102, 241, 0.18)',
                color: '#a5b4fc',
                border: '1px solid rgba(99, 102, 241, 0.35)',
              }}
            />
          )}
        </Stack>

        {/* Date Preset Quick Pills */}
        <Stack direction="row" spacing={0.85} flexWrap="wrap" useFlexGap alignItems="center">
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontWeight: 600, mr: 0.5 }}
          >
            Date Window:
          </Typography>
          {DATE_PRESETS.map((preset) => {
            const isSelected = datePreset === preset.id;
            return (
              <Chip
                key={preset.id}
                label={preset.label}
                size="small"
                clickable
                onClick={() => onPresetChange(preset.id)}
                sx={{
                  fontWeight: 600,
                  fontSize: '0.74rem',
                  height: 27,
                  backgroundColor: isSelected
                    ? 'rgba(99, 102, 241, 0.22)'
                    : 'rgba(30, 41, 59, 0.65)',
                  color: isSelected ? '#c7d2fe' : '#94a3b8',
                  border: isSelected
                    ? '1px solid rgba(99, 102, 241, 0.55)'
                    : '1px solid rgba(148, 163, 184, 0.14)',
                  '&:hover': {
                    backgroundColor: isSelected
                      ? 'rgba(99, 102, 241, 0.3)'
                      : 'rgba(51, 65, 85, 0.6)',
                  },
                }}
              />
            );
          })}

          {activeFiltersCount > 0 && (
            <Button
              size="small"
              color="error"
              variant="text"
              startIcon={<FilterAltOffRoundedIcon fontSize="small" />}
              onClick={onResetFilters}
              sx={{
                ml: 0.5,
                py: 0.3,
                px: 1.2,
                fontSize: '0.76rem',
                color: '#f87171',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                '&:hover': {
                  backgroundColor: 'rgba(239, 68, 68, 0.18)',
                },
              }}
            >
              Reset Filters
            </Button>
          )}
        </Stack>
      </Stack>

      {/* Main Filter Inputs Grid: Search, Start Date, End Date, Category, Status */}
      <Grid container spacing={2} alignItems="center">
        {/* Search Input */}
        <Grid item xs={12} md={3.5}>
          <TextField
            fullWidth
            size="small"
            label="Search Order, Customer, Product, SKU"
            placeholder="e.g. ORD-9048, Elena, Workstation..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon sx={{ color: 'text.secondary', fontSize: 19 }} />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                  >
                    <CloseRoundedIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Grid>

        {/* Start Date */}
        <Grid item xs={6} sm={3} md={2}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Start Date (From)"
            value={startDate}
            onChange={(e) => onDateChange('startDate', e.target.value)}
            InputLabelProps={{ shrink: true }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarMonthRoundedIcon sx={{ color: '#818cf8', fontSize: 17 }} />
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        {/* End Date */}
        <Grid item xs={6} sm={3} md={2}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="End Date (To)"
            value={endDate}
            onChange={(e) => onDateChange('endDate', e.target.value)}
            InputLabelProps={{ shrink: true }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarMonthRoundedIcon sx={{ color: '#22d3ee', fontSize: 17 }} />
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        {/* Product Category Filter */}
        <Grid item xs={12} sm={3} md={2.5}>
          <FormControl fullWidth size="small">
            <InputLabel id="category-filter-label">Product Category</InputLabel>
            <Select
              labelId="category-filter-label"
              label="Product Category"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              startAdornment={
                <InputAdornment position="start">
                  <CategoryRoundedIcon sx={{ color: '#a78bfa', fontSize: 17 }} />
                </InputAdornment>
              }
            >
              <MenuItem value="ALL">
                <Typography sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  All Categories ({ORDER_CATEGORIES.length})
                </Typography>
              </MenuItem>
              {ORDER_CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: CATEGORY_COLORS[cat] || '#6366f1',
                      }}
                    />
                    <Typography sx={{ fontSize: '0.84rem' }}>{cat}</Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Order Status Filter */}
        <Grid item xs={12} sm={3} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel id="status-filter-label">Order Status</InputLabel>
            <Select
              labelId="status-filter-label"
              label="Order Status"
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
            >
              <MenuItem value="ALL">
                <Typography sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  All Statuses
                </Typography>
              </MenuItem>
              {ORDER_STATUSES.map((st) => (
                <MenuItem key={st} value={st}>
                  <Stack direction="row" spacing={1.2} alignItems="center">
                    <StatusDot status={st} size={8} />
                    <Typography
                      sx={{
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: STATUS_META[st].lightColor,
                      }}
                    >
                      {st}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Divider sx={{ my: 2, borderColor: 'rgba(148, 163, 184, 0.1)' }} />

      {/* Bottom Interactive Status Indicator Filter Bar */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={1.5}
      >
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontWeight: 600, mr: 0.5 }}
          >
            Quick Status Filter:
          </Typography>

          {/* All Status Pill */}
          <Box
            onClick={() => onStatusChange('ALL')}
            sx={{
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 1.4,
              py: 0.5,
              borderRadius: '999px',
              fontSize: '0.76rem',
              fontWeight: 700,
              transition: 'all 0.18s ease',
              backgroundColor:
                status === 'ALL' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(30, 41, 59, 0.55)',
              border:
                status === 'ALL'
                  ? '1px solid rgba(99, 102, 241, 0.55)'
                  : '1px solid rgba(148, 163, 184, 0.15)',
              color: status === 'ALL' ? '#e0e7ff' : '#94a3b8',
              '&:hover': {
                backgroundColor: 'rgba(99, 102, 241, 0.25)',
              },
            }}
          >
            <span>All Orders</span>
            <Box
              component="span"
              className="mono-font"
              sx={{
                px: 0.75,
                py: 0.1,
                borderRadius: '999px',
                backgroundColor: 'rgba(15, 23, 42, 0.65)',
                fontSize: '0.7rem',
              }}
            >
              {statusCounts.ALL || 0}
            </Box>
          </Box>

          {/* 4 Colored Status Indicator Pills: Completed, Processing, Pending, Cancelled */}
          {ORDER_STATUSES.map((st) => {
            const meta = STATUS_META[st];
            const isSelected = status === st;
            const count = statusCounts[st] || 0;

            return (
              <Box
                key={st}
                onClick={() => onStatusChange(isSelected ? 'ALL' : st)}
                sx={{
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.9,
                  px: 1.4,
                  py: 0.5,
                  borderRadius: '999px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  transition: 'all 0.18s ease',
                  backgroundColor: isSelected ? meta.bg : 'rgba(30, 41, 59, 0.5)',
                  border: isSelected
                    ? `1px solid ${meta.color}`
                    : '1px solid rgba(148, 163, 184, 0.14)',
                  color: isSelected ? meta.lightColor : '#cbd5e1',
                  boxShadow: isSelected ? `0 0 14px -3px ${meta.color}` : 'none',
                  '&:hover': {
                    backgroundColor: meta.bg,
                    borderColor: meta.border,
                  },
                }}
              >
                <StatusDot status={st} size={8} />
                <span>{st}</span>
                <Box
                  component="span"
                  className="mono-font"
                  sx={{
                    px: 0.75,
                    py: 0.1,
                    borderRadius: '999px',
                    backgroundColor: 'rgba(15, 23, 42, 0.7)',
                    color: meta.lightColor,
                    fontSize: '0.7rem',
                  }}
                >
                  {count}
                </Box>
              </Box>
            );
          })}
        </Stack>

        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Matching Orders:{' '}
          <Box component="span" sx={{ color: '#f8fafc', fontWeight: 700 }}>
            {totalMatchingCount}
          </Box>
        </Typography>
      </Stack>
    </Paper>
  );
}
