import {
  ORDER_STATUSES,
  STATUS_META,
  ORDER_CATEGORIES,
  CATEGORY_COLORS,
  daysAgoISO,
  formatDateISO,
} from '../data/mockOrders';

export const DATE_PRESETS = [
  { id: 'ALL', label: 'All Time (90D)', days: null },
  { id: '7D', label: 'Last 7 Days', days: 7 },
  { id: '14D', label: 'Last 14 Days', days: 14 },
  { id: '30D', label: 'Last 30 Days', days: 30 },
  { id: '60D', label: 'Last 60 Days', days: 60 },
  { id: 'CUSTOM', label: 'Custom Range', days: null },
];

export function getPresetDateBounds(presetId, allOrders = []) {
  const todayISO = formatDateISO(new Date());
  if (presetId === 'ALL' || !presetId) {
    if (!allOrders.length) {
      return { startDate: daysAgoISO(90), endDate: todayISO };
    }
    const sortedDates = allOrders.map((o) => o.orderDate).sort();
    return {
      startDate: sortedDates[0] || daysAgoISO(90),
      endDate: sortedDates[sortedDates.length - 1] || todayISO,
    };
  }

  const preset = DATE_PRESETS.find((p) => p.id === presetId);
  if (preset && preset.days) {
    return {
      startDate: daysAgoISO(preset.days - 1),
      endDate: todayISO,
    };
  }

  return { startDate: daysAgoISO(30), endDate: todayISO };
}

export function filterOrders(orders, filters) {
  const { startDate, endDate, category, status, searchQuery } = filters;
  const query = (searchQuery || '').trim().toLowerCase();

  return orders.filter((order) => {
    if (startDate && order.orderDate < startDate) return false;
    if (endDate && order.orderDate > endDate) return false;
    if (category && category !== 'ALL' && order.category !== category) return false;
    if (status && status !== 'ALL' && order.status !== status) return false;

    if (query) {
      const matchesId = order.id.toLowerCase().includes(query);
      const matchesCustomer = order.customerName.toLowerCase().includes(query);
      const matchesEmail = order.customerEmail.toLowerCase().includes(query);
      const matchesCompany = (order.company || '').toLowerCase().includes(query);
      const matchesProduct = order.product.toLowerCase().includes(query);
      const matchesCategory = order.category.toLowerCase().includes(query);
      const matchesSku = (order.sku || '').toLowerCase().includes(query);

      if (
        !matchesId &&
        !matchesCustomer &&
        !matchesEmail &&
        !matchesCompany &&
        !matchesProduct &&
        !matchesCategory &&
        !matchesSku
      ) {
        return false;
      }
    }

    return true;
  });
}

export function computeDashboardKPIs(filteredOrders, allOrders) {
  // Active revenue excludes Cancelled unless user specifically filters only Cancelled orders
  const nonCancelled = filteredOrders.filter((o) => o.status !== 'Cancelled');
  const effectiveForRevenue = nonCancelled.length > 0 ? nonCancelled : filteredOrders;

  const totalRevenue = effectiveForRevenue.reduce((sum, o) => sum + o.totalAmount, 0);
  const grossOrderVolume = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const totalSalesUnits = effectiveForRevenue.reduce((sum, o) => sum + o.quantity, 0);
  const totalOrdersCount = filteredOrders.length;

  const avgOrderValue =
    effectiveForRevenue.length > 0
      ? Math.round(totalRevenue / effectiveForRevenue.length)
      : 0;

  const completedCount = filteredOrders.filter((o) => o.status === 'Completed').length;
  const processingCount = filteredOrders.filter((o) => o.status === 'Processing').length;
  const pendingCount = filteredOrders.filter((o) => o.status === 'Pending').length;
  const cancelledCount = filteredOrders.filter((o) => o.status === 'Cancelled').length;

  const completionRate =
    totalOrdersCount > 0 ? Math.round((completedCount / totalOrdersCount) * 1000) / 10 : 0;

  // Unique customers & returning customers
  const customerOrderCounts = {};
  filteredOrders.forEach((o) => {
    const key = o.customerEmail || o.customerName;
    customerOrderCounts[key] = (customerOrderCounts[key] || 0) + 1;
  });
  const uniqueCustomersCount = Object.keys(customerOrderCounts).length;
  const repeatCustomersCount = Object.values(customerOrderCounts).filter((c) => c > 1).length;

  // Also check global repeat customers if filtered range is narrow
  const globalCustomerCounts = {};
  allOrders.forEach((o) => {
    const key = o.customerEmail || o.customerName;
    globalCustomerCounts[key] = (globalCustomerCounts[key] || 0) + 1;
  });
  const activeRepeatInGlobal = Object.keys(customerOrderCounts).filter(
    (key) => globalCustomerCounts[key] > 1
  ).length;

  const repeatCustomerRate =
    uniqueCustomersCount > 0
      ? Math.round(
          ((repeatCustomersCount || activeRepeatInGlobal) / uniqueCustomersCount) * 1000
        ) / 10
      : 0;

  const revenuePerCustomer =
    uniqueCustomersCount > 0 ? Math.round(totalRevenue / uniqueCustomersCount) : 0;

  // Split filtered orders chronologically into earlier half vs recent half to compute real trend %
  const chronological = [...filteredOrders].sort((a, b) =>
    a.orderDate.localeCompare(b.orderDate)
  );
  let revenueGrowth = 0;
  let salesGrowth = 0;

  if (chronological.length >= 2) {
    const mid = Math.floor(chronological.length / 2);
    const firstHalf = chronological.slice(0, mid);
    const secondHalf = chronological.slice(mid);

    const firstRev = firstHalf
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.totalAmount, 0);
    const secondRev = secondHalf
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.totalAmount, 0);

    revenueGrowth =
      firstRev > 0 ? Math.round(((secondRev - firstRev) / firstRev) * 1000) / 10 : 0;

    const firstUnits = firstHalf
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.quantity, 0);
    const secondUnits = secondHalf
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.quantity, 0);

    salesGrowth =
      firstUnits > 0 ? Math.round(((secondUnits - firstUnits) / firstUnits) * 1000) / 10 : 0;
  }

  return {
    totalRevenue,
    grossOrderVolume,
    revenueGrowth,
    totalSalesUnits,
    avgOrderValue,
    salesGrowth,
    totalOrdersCount,
    completedCount,
    processingCount,
    pendingCount,
    cancelledCount,
    completionRate,
    uniqueCustomersCount,
    repeatCustomersCount: repeatCustomersCount || activeRepeatInGlobal,
    repeatCustomerRate,
    revenuePerCustomer,
  };
}

export function buildTrendSeries(filteredOrders, granularity = 'DAILY') {
  if (!filteredOrders.length) return [];

  const buckets = new Map();
  const sorted = [...filteredOrders].sort((a, b) => a.orderDate.localeCompare(b.orderDate));

  sorted.forEach((order) => {
    const [year, month, day] = order.orderDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);

    let key = order.orderDate;
    let label = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    if (granularity === 'WEEKLY') {
      // Group by start of week (Monday)
      const dayOfWeek = dateObj.getDay();
      const diff = dateObj.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const weekStart = new Date(dateObj);
      weekStart.setDate(diff);
      key = formatDateISO(weekStart);
      label = `Wk of ${weekStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })}`;
    } else if (granularity === 'MONTHLY') {
      key = `${year}-${String(month).padStart(2, '0')}`;
      label = dateObj.toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
    }

    if (!buckets.has(key)) {
      buckets.set(key, {
        key,
        dateLabel: label,
        revenue: 0,
        grossRevenue: 0,
        salesUnits: 0,
        ordersCount: 0,
        completedOrders: 0,
      });
    }

    const bucket = buckets.get(key);
    bucket.ordersCount += 1;
    bucket.grossRevenue += order.totalAmount;

    if (order.status !== 'Cancelled') {
      bucket.revenue += order.totalAmount;
      bucket.salesUnits += order.quantity;
    }
    if (order.status === 'Completed') {
      bucket.completedOrders += 1;
    }
  });

  return Array.from(buckets.values()).map((b) => ({
    ...b,
    avgOrderValue: b.ordersCount > 0 ? Math.round(b.grossRevenue / b.ordersCount) : 0,
  }));
}

export function buildStatusDistribution(filteredOrders) {
  const total = filteredOrders.length;

  return ORDER_STATUSES.map((statusName) => {
    const matching = filteredOrders.filter((o) => o.status === statusName);
    const count = matching.length;
    const revenue = matching.reduce((sum, o) => sum + o.totalAmount, 0);
    const units = matching.reduce((sum, o) => sum + o.quantity, 0);
    const percentage = total > 0 ? Math.round((count / total) * 1000) / 10 : 0;

    return {
      name: statusName,
      value: count,
      revenue,
      units,
      percentage,
      color: STATUS_META[statusName].color,
      lightColor: STATUS_META[statusName].lightColor,
      bg: STATUS_META[statusName].bg,
      border: STATUS_META[statusName].border,
      description: STATUS_META[statusName].description,
    };
  });
}

export function buildCategoryBreakdown(filteredOrders) {
  const totalRev = filteredOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return ORDER_CATEGORIES.map((category) => {
    const matching = filteredOrders.filter((o) => o.category === category);
    const activeMatching = matching.filter((o) => o.status !== 'Cancelled');
    const revenue = activeMatching.reduce((sum, o) => sum + o.totalAmount, 0);
    const units = activeMatching.reduce((sum, o) => sum + o.quantity, 0);
    const ordersCount = matching.length;
    const share = totalRev > 0 ? Math.round((revenue / totalRev) * 1000) / 10 : 0;

    return {
      category,
      revenue,
      units,
      ordersCount,
      share,
      color: CATEGORY_COLORS[category] || '#6366f1',
    };
  }).sort((a, b) => b.revenue - a.revenue);
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatReadableDate(isoDate) {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function exportOrdersToCSV(orders) {
  const headers = [
    'Order ID',
    'Order Date',
    'Customer Name',
    'Customer Email',
    'Company',
    'Category',
    'Product',
    'SKU',
    'Quantity',
    'Unit Price ($)',
    'Total Amount ($)',
    'Status',
    'Payment Method',
    'Shipping City',
  ];

  const rows = orders.map((o) => [
    o.id,
    o.orderDate,
    `"${(o.customerName || '').replace(/"/g, '""')}"`,
    o.customerEmail,
    `"${(o.company || '').replace(/"/g, '""')}"`,
    `"${o.category}"`,
    `"${(o.product || '').replace(/"/g, '""')}"`,
    o.sku || '',
    o.quantity,
    o.unitPrice,
    o.totalAmount,
    o.status,
    `"${o.paymentMethod || ''}"`,
    `"${(o.shippingCity || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `nexus-oms-orders-${formatDateISO(new Date())}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
