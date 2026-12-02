import React, { useState, useMemo, useEffect } from 'react';
import {
  ThemeProvider,
  CssBaseline,
  Container,
  Grid,
  Box,
  Snackbar,
  Alert,
  Typography,
  Stack,
} from '@mui/material';
import { darkDashboardTheme } from './theme/muiTheme';
import { ORDER_STATUSES } from './data/mockOrders';
import {
  getPresetDateBounds,
  filterOrders,
  computeDashboardKPIs,
  buildTrendSeries,
  exportOrdersToCSV,
} from './utils/analytics';
import DashboardHeader from './components/DashboardHeader';
import FilterToolbar from './components/FilterToolbar';
import KpiWidgetsGrid from './components/KpiWidgetsGrid';
import RevenueSalesLineChart from './components/RevenueSalesLineChart';
import OrderStatusPieChart from './components/OrderStatusPieChart';
import CategoryPerformanceBar from './components/CategoryPerformanceBar';
import RecentOrdersTable from './components/RecentOrdersTable';
import OrderDetailsDialog from './components/OrderDetailsDialog';
import CreateOrderDialog from './components/CreateOrderDialog';

const STORAGE_KEY = 'nexus_oms_orders_v2';

function loadInitialOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export default function App() {
  const [orders, setOrders] = useState(loadInitialOrders);

  // Initialize date bounds for 'ALL' preset
  const initialBounds = useMemo(() => getPresetDateBounds('ALL', orders), []);

  const [filters, setFilters] = useState({
    datePreset: 'ALL',
    startDate: initialBounds.startDate,
    endDate: initialBounds.endDate,
    category: 'ALL',
    status: 'ALL',
    searchQuery: '',
  });

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota issues
    }
  }, [orders]);

  // Orders matching Date Range, Category, and Search (used to compute live counts per Status pill)
  const ordersWithoutStatusFilter = useMemo(() => {
    return filterOrders(orders, { ...filters, status: 'ALL' });
  }, [orders, filters]);

  const statusCounts = useMemo(() => {
    const counts = { ALL: ordersWithoutStatusFilter.length };
    ORDER_STATUSES.forEach((st) => {
      counts[st] = ordersWithoutStatusFilter.filter((o) => o.status === st).length;
    });
    return counts;
  }, [ordersWithoutStatusFilter]);

  // Fully filtered orders for KPIs, Charts, and Table
  const filteredOrders = useMemo(() => {
    return filterOrders(orders, filters);
  }, [orders, filters]);

  const kpis = useMemo(() => {
    return computeDashboardKPIs(filteredOrders, orders);
  }, [filteredOrders, orders]);

  const trendSeries = useMemo(() => {
    return buildTrendSeries(filteredOrders, 'DAILY');
  }, [filteredOrders]);

  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return null;
    return orders.find((o) => o.id === selectedOrderId) || null;
  }, [orders, selectedOrderId]);

  const nextOrderNumber = useMemo(() => {
    const nums = orders
      .map((o) => parseInt(String(o.id).replace(/\D/g, ''), 10))
      .filter((n) => !Number.isNaN(n));
    return nums.length > 0 ? Math.max(...nums) + 1 : 1001;
  }, [orders]);

  // Filter Handlers
  const handlePresetChange = (presetId) => {
    if (presetId === 'CUSTOM') {
      setFilters((prev) => ({ ...prev, datePreset: 'CUSTOM' }));
      return;
    }
    const bounds = getPresetDateBounds(presetId, orders);
    setFilters((prev) => ({
      ...prev,
      datePreset: presetId,
      startDate: bounds.startDate,
      endDate: bounds.endDate,
    }));
  };

  const handleDateChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      datePreset: 'CUSTOM',
      [field]: value,
    }));
  };

  const handleCategoryChange = (category) => {
    setFilters((prev) => ({ ...prev, category }));
  };

  const handleStatusChange = (status) => {
    setFilters((prev) => ({ ...prev, status }));
  };

  const handleSearchChange = (searchQuery) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
  };

  const handleResetFilters = () => {
    const bounds = getPresetDateBounds('ALL', orders);
    setFilters({
      datePreset: 'ALL',
      startDate: bounds.startDate,
      endDate: bounds.endDate,
      category: 'ALL',
      status: 'ALL',
      searchQuery: '',
    });
    setToast({
      open: true,
      message: 'All dashboard filters have been reset.',
      severity: 'info',
    });
  };

  // Order Mutation Handlers
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
    );
    setToast({
      open: true,
      message: `Order #${orderId} status updated to ${newStatus}.`,
      severity: 'success',
    });
  };

  const handleCreateOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    // Ensure endDate covers the newly created order date if needed
    setFilters((prev) => ({
      ...prev,
      endDate: newOrder.orderDate > prev.endDate ? newOrder.orderDate : prev.endDate,
      startDate: newOrder.orderDate < prev.startDate ? newOrder.orderDate : prev.startDate,
    }));
    setToast({
      open: true,
      message: `Created Order #${newOrder.id} for ${newOrder.customerName}.`,
      severity: 'success',
    });
  };

  const handleDeleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setToast({
      open: true,
      message: `Order #${orderId} removed.`,
      severity: 'warning',
    });
  };

  const handleExportCSV = () => {
    exportOrdersToCSV(filteredOrders);
    setToast({
      open: true,
      message: `Exported ${filteredOrders.length} orders to CSV.`,
      severity: 'success',
    });
  };

  return (
    <ThemeProvider theme={darkDashboardTheme}>
      <CssBaseline />

      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Top Navigation Bar */}
        <DashboardHeader
          totalOrdersCount={orders.length}
          filteredOrdersCount={filteredOrders.length}
          onOpenCreateOrder={() => setCreateDialogOpen(true)}
          onExportCSV={handleExportCSV}
        />

        {/* Main Content Container */}
        <Container maxWidth="xl" sx={{ py: 3.5, flex: 1 }}>
          {/* Multi-Dimensional Filter Bar (Date Range, Category, Status, Search) */}
          <FilterToolbar
            filters={filters}
            onPresetChange={handlePresetChange}
            onDateChange={handleDateChange}
            onCategoryChange={handleCategoryChange}
            onStatusChange={handleStatusChange}
            onSearchChange={handleSearchChange}
            onResetFilters={handleResetFilters}
            statusCounts={statusCounts}
            totalMatchingCount={filteredOrders.length}
          />

          {/* 4 Required KPI Widgets: Revenue, Sales, Orders, Customers */}
          <KpiWidgetsGrid kpis={kpis} trendSeries={trendSeries} />

          {/* Graphical Analytics Section: Recharts LineChart + Recharts PieChart */}
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} lg={7.5}>
              <RevenueSalesLineChart filteredOrders={filteredOrders} />
            </Grid>
            <Grid item xs={12} lg={4.5}>
              <OrderStatusPieChart
                filteredOrders={filteredOrders}
                activeStatusFilter={filters.status}
                onSelectStatusFilter={handleStatusChange}
              />
            </Grid>
          </Grid>

          {/* Interactive Product Category Breakdown */}
          <CategoryPerformanceBar
            filteredOrders={filteredOrders}
            activeCategory={filters.category}
            onSelectCategory={handleCategoryChange}
          />

          {/* Recent Orders Table Widget */}
          <RecentOrdersTable
            orders={filteredOrders}
            onStatusChange={handleUpdateOrderStatus}
            onSelectOrder={(order) => setSelectedOrderId(order.id)}
            onDeleteOrder={handleDeleteOrder}
          />
        </Container>

        {/* Footer */}
        <Box
          component="footer"
          sx={{
            py: 2.5,
            px: 3,
            mt: 4,
            borderTop: '1px solid rgba(148, 163, 184, 0.12)',
            backgroundColor: 'rgba(9, 13, 22, 0.7)',
          }}
        >
          <Container maxWidth="xl">
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems="center"
              spacing={1}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Assignment 11 — Order Management Analytics Dashboard · Built with React, Material UI & Recharts
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Real-Time Filtering: Date Range · Product Category · Order Status (`Completed`, `Processing`, `Pending`, `Cancelled`)
              </Typography>
            </Stack>
          </Container>
        </Box>

        {/* Order Details & Status Inspector Modal */}
        <OrderDetailsDialog
          open={Boolean(selectedOrder)}
          order={selectedOrder}
          onClose={() => setSelectedOrderId(null)}
          onStatusChange={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
        />

        {/* Create New Order Modal */}
        <CreateOrderDialog
          open={createDialogOpen}
          onClose={() => setCreateDialogOpen(false)}
          onCreateOrder={handleCreateOrder}
          nextOrderNumber={nextOrderNumber}
        />

        {/* Action Feedback Snackbar */}
        <Snackbar
          open={toast.open}
          autoHideDuration={3200}
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setToast((prev) => ({ ...prev, open: false }))}
            severity={toast.severity}
            variant="filled"
            sx={{ fontWeight: 600, borderRadius: 2.5 }}
          >
            {toast.message}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}
