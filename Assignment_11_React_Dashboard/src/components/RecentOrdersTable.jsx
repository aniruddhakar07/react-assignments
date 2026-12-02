import React, { useState, useMemo } from 'react';
import {
  Paper,
  Box,
  Typography,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import TableChartRoundedIcon from '@mui/icons-material/TableChartRounded';
import { CATEGORY_COLORS } from '../data/mockOrders';
import { formatCurrency, formatReadableDate } from '../utils/analytics';
import { InteractiveStatusSelect } from './StatusIndicator';

function getInitials(name = '') {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function RecentOrdersTable({
  orders,
  onStatusChange,
  onSelectOrder,
  onDeleteOrder,
}) {
  const [orderBy, setOrderBy] = useState('orderDate');
  const [orderDirection, setOrderDirection] = useState('desc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && orderDirection === 'asc';
    setOrderDirection(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      let valA = a[orderBy];
      let valB = b[orderBy];

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = (valB || '').toLowerCase();
      }

      if (valA < valB) return orderDirection === 'asc' ? -1 : 1;
      if (valA > valB) return orderDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [orders, orderBy, orderDirection]);

  // Ensure current page is valid when filters reduce row count
  const safePage =
    sortedOrders.length > 0 && page * rowsPerPage >= sortedOrders.length ? 0 : page;

  const paginatedOrders = useMemo(() => {
    const start = safePage * rowsPerPage;
    return sortedOrders.slice(start, start + rowsPerPage);
  }, [sortedOrders, safePage, rowsPerPage]);

  const headCells = [
    { id: 'id', label: 'Order ID', align: 'left' },
    { id: 'orderDate', label: 'Order Date', align: 'left' },
    { id: 'customerName', label: 'Customer', align: 'left' },
    { id: 'product', label: 'Product & Category', align: 'left' },
    { id: 'quantity', label: 'Qty', align: 'right' },
    { id: 'totalAmount', label: 'Amount', align: 'right' },
    { id: 'paymentMethod', label: 'Payment', align: 'left' },
    { id: 'status', label: 'Order Status', align: 'left' },
    { id: 'actions', label: 'Actions', align: 'right', disableSort: true },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3.5,
        overflow: 'hidden',
        background:
          'linear-gradient(160deg, rgba(17, 24, 39, 0.97) 0%, rgba(15, 23, 42, 0.94) 100%)',
        border: '1px solid rgba(148, 163, 184, 0.14)',
      }}
    >
      {/* Table Widget Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1.5}
        sx={{
          p: { xs: 2, md: 2.5 },
          borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              backgroundColor: 'rgba(99, 102, 241, 0.16)',
              border: '1px solid rgba(99, 102, 241, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TableChartRoundedIcon sx={{ color: '#818cf8', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>
              Recent Orders Directory
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Click any order row to inspect details or change its status inline to update charts in real time
            </Typography>
          </Box>
        </Stack>

        <Chip
          size="small"
          label={`${orders.length} Matching Records`}
          sx={{
            backgroundColor: 'rgba(99, 102, 241, 0.14)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            color: '#c7d2fe',
            fontWeight: 700,
          }}
        />
      </Stack>

      {/* Material UI Table */}
      <TableContainer sx={{ maxHeight: 620 }}>
        <Table stickyHeader size="medium" aria-label="Recent Orders Table">
          <TableHead>
            <TableRow>
              {headCells.map((cell) => (
                <TableCell key={cell.id} align={cell.align}>
                  {cell.disableSort ? (
                    cell.label
                  ) : (
                    <TableSortLabel
                      active={orderBy === cell.id}
                      direction={orderBy === cell.id ? orderDirection : 'asc'}
                      onClick={() => handleRequestSort(cell.id)}
                      sx={{
                        '&.Mui-active': {
                          color: '#f8fafc',
                        },
                        '& .MuiTableSortLabel-icon': {
                          color: '#818cf8 !important',
                        },
                      }}
                    >
                      {cell.label}
                    </TableSortLabel>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#cbd5e1' }}>
                    No orders found
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Click &ldquo;New Order&rdquo; in the top navigation bar to add your own orders, or adjust the active filters above.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedOrders.map((order) => {
                const catColor = CATEGORY_COLORS[order.category] || '#6366f1';

                return (
                  <TableRow
                    key={order.id}
                    hover
                    onClick={() => onSelectOrder(order)}
                    sx={{
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(99, 102, 241, 0.06) !important',
                      },
                    }}
                  >
                    {/* Order ID */}
                    <TableCell>
                      <Typography
                        className="mono-font"
                        sx={{
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          color: '#818cf8',
                        }}
                      >
                        #{order.id}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontSize: '0.68rem' }}
                      >
                        {order.priority || 'Standard'}
                      </Typography>
                    </TableCell>

                    {/* Order Date */}
                    <TableCell>
                      <Typography sx={{ fontSize: '0.83rem', fontWeight: 600, color: '#e2e8f0' }}>
                        {formatReadableDate(order.orderDate)}
                      </Typography>
                      <Typography
                        variant="caption"
                        className="mono-font"
                        sx={{ color: 'text.secondary', fontSize: '0.7rem' }}
                      >
                        {order.orderDate}
                      </Typography>
                    </TableCell>

                    {/* Customer */}
                    <TableCell>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Avatar
                          sx={{
                            width: 33,
                            height: 33,
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            backgroundColor: 'rgba(99, 102, 241, 0.2)',
                            color: '#c7d2fe',
                            border: '1px solid rgba(99, 102, 241, 0.4)',
                          }}
                        >
                          {getInitials(order.customerName)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            noWrap
                            sx={{ fontSize: '0.84rem', fontWeight: 600, color: '#f8fafc' }}
                          >
                            {order.customerName}
                          </Typography>
                          <Typography
                            noWrap
                            variant="caption"
                            sx={{ color: 'text.secondary', display: 'block', fontSize: '0.72rem' }}
                          >
                            {order.company || order.customerEmail}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* Product & Category */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          color: '#f1f5f9',
                          mb: 0.4,
                        }}
                      >
                        {order.product}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          size="small"
                          label={order.category}
                          sx={{
                            height: 20,
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            backgroundColor: `${catColor}20`,
                            color: catColor,
                            border: `1px solid ${catColor}55`,
                          }}
                        />
                        {order.sku && (
                          <Typography
                            variant="caption"
                            className="mono-font"
                            sx={{ color: 'text.secondary', fontSize: '0.68rem' }}
                          >
                            {order.sku}
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>

                    {/* Quantity */}
                    <TableCell align="right">
                      <Typography
                        className="mono-font"
                        sx={{ fontSize: '0.84rem', fontWeight: 700, color: '#e2e8f0' }}
                      >
                        {order.quantity}
                      </Typography>
                      <Typography
                        variant="caption"
                        className="mono-font"
                        sx={{ color: 'text.secondary', fontSize: '0.68rem' }}
                      >
                        @{formatCurrency(order.unitPrice)}
                      </Typography>
                    </TableCell>

                    {/* Total Amount */}
                    <TableCell align="right">
                      <Typography
                        className="mono-font"
                        sx={{
                          fontSize: '0.9rem',
                          fontWeight: 800,
                          color:
                            order.status === 'Cancelled'
                              ? '#94a3b8'
                              : '#f8fafc',
                          textDecoration:
                            order.status === 'Cancelled' ? 'line-through' : 'none',
                        }}
                      >
                        {formatCurrency(order.totalAmount)}
                      </Typography>
                    </TableCell>

                    {/* Payment Method */}
                    <TableCell>
                      <Typography sx={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: 500 }}>
                        {order.paymentMethod || 'Corporate Card'}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontSize: '0.68rem' }}
                      >
                        {order.shippingCity || 'United States'}
                      </Typography>
                    </TableCell>

                    {/* Colored Status Indicator + Interactive Switcher */}
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <InteractiveStatusSelect
                        status={order.status}
                        onChange={(newStatus) => onStatusChange(order.id, newStatus)}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title="Inspect Order Details">
                          <IconButton
                            size="small"
                            onClick={() => onSelectOrder(order)}
                            sx={{
                              color: '#94a3b8',
                              '&:hover': {
                                color: '#818cf8',
                                backgroundColor: 'rgba(99, 102, 241, 0.14)',
                              },
                            }}
                          >
                            <VisibilityRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Order">
                          <IconButton
                            size="small"
                            onClick={() => onDeleteOrder(order.id)}
                            sx={{
                              color: '#64748b',
                              '&:hover': {
                                color: '#f87171',
                                backgroundColor: 'rgba(239, 68, 68, 0.14)',
                              },
                            }}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Footer */}
      <TablePagination
        component="div"
        count={sortedOrders.length}
        page={safePage}
        onPageChange={(_, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[8, 10, 15, 25, 50]}
        sx={{
          borderTop: '1px solid rgba(148, 163, 184, 0.12)',
          color: '#cbd5e1',
        }}
      />
    </Paper>
  );
}
