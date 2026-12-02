import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Stack,
  Grid,
  Button,
  Divider,
  IconButton,
  Chip,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { ORDER_STATUSES, STATUS_META, CATEGORY_COLORS } from '../data/mockOrders';
import { formatCurrency, formatReadableDate } from '../utils/analytics';
import { StatusBadge, StatusDot } from './StatusIndicator';

export default function OrderDetailsDialog({
  order,
  open,
  onClose,
  onStatusChange,
  onDeleteOrder,
}) {
  if (!order) return null;

  const catColor = CATEGORY_COLORS[order.category] || '#6366f1';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          backgroundColor: '#0f172a',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.75)',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1.5,
          borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Typography
            variant="h6"
            className="mono-font"
            sx={{ fontWeight: 800, color: '#818cf8' }}
          >
            #{order.id}
          </Typography>
          <StatusBadge status={order.status} showTooltip={false} />
        </Stack>
        <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5 }}>
        {/* Status Lifecycle Switcher */}
        <Box
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: 2.5,
            backgroundColor: 'rgba(17, 24, 39, 0.9)',
            border: '1px solid rgba(148, 163, 184, 0.14)',
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              display: 'block',
              mb: 1.2,
            }}
          >
            Update Order Fulfillment Status
          </Typography>

          <Grid container spacing={1}>
            {ORDER_STATUSES.map((st) => {
              const meta = STATUS_META[st];
              const isSelected = order.status === st;
              return (
                <Grid item xs={6} sm={3} key={st}>
                  <Box
                    onClick={() => onStatusChange(order.id, st)}
                    sx={{
                      cursor: 'pointer',
                      py: 1,
                      px: 1.25,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 0.85,
                      backgroundColor: isSelected ? meta.bg : 'rgba(30, 41, 59, 0.5)',
                      border: isSelected
                        ? `1px solid ${meta.color}`
                        : '1px solid rgba(148, 163, 184, 0.16)',
                      color: isSelected ? meta.lightColor : '#94a3b8',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      transition: 'all 0.16s ease',
                      '&:hover': {
                        borderColor: meta.color,
                        backgroundColor: meta.bg,
                      },
                    }}
                  >
                    <StatusDot status={st} size={8} />
                    <span>{st}</span>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Box>

        {/* Customer & Fulfillment Metadata */}
        <Grid container spacing={2} sx={{ mb: 2.5 }}>
          <Grid item xs={12} sm={6}>
            <Box
              sx={{
                p: 2,
                height: '100%',
                borderRadius: 2.5,
                backgroundColor: 'rgba(17, 24, 39, 0.7)',
                border: '1px solid rgba(148, 163, 184, 0.12)',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <PersonOutlineRoundedIcon sx={{ fontSize: 18, color: '#818cf8' }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#94a3b8' }}>
                  CUSTOMER ACCOUNT
                </Typography>
              </Stack>
              <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc' }}>
                {order.customerName}
              </Typography>
              <Typography variant="body2" sx={{ color: '#cbd5e1', fontSize: '0.82rem' }}>
                {order.company || 'Enterprise Account'}
              </Typography>
              <Typography
                variant="caption"
                className="mono-font"
                sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}
              >
                {order.customerEmail}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box
              sx={{
                p: 2,
                height: '100%',
                borderRadius: 2.5,
                backgroundColor: 'rgba(17, 24, 39, 0.7)',
                border: '1px solid rgba(148, 163, 184, 0.12)',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <LocalShippingRoundedIcon sx={{ fontSize: 18, color: '#22d3ee' }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#94a3b8' }}>
                  LOGISTICS & BILLING
                </Typography>
              </Stack>
              <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#f8fafc' }}>
                Date: {formatReadableDate(order.orderDate)}
              </Typography>
              <Typography variant="body2" sx={{ color: '#cbd5e1', fontSize: '0.82rem', mt: 0.3 }}>
                Payment: {order.paymentMethod || 'Corporate Card'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.4 }}>
                Destination: {order.shippingCity || 'San Francisco, CA'} ({order.priority || 'Standard'})
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Line Item Summary */}
        <Box
          sx={{
            p: 2,
            borderRadius: 2.5,
            backgroundColor: 'rgba(17, 24, 39, 0.85)',
            border: '1px solid rgba(148, 163, 184, 0.14)',
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Inventory2OutlinedIcon sx={{ fontSize: 18, color: '#34d399' }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#94a3b8' }}>
              ORDER LINE ITEM BREAKDOWN
            </Typography>
          </Stack>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
            sx={{ mb: 1.5 }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc' }}>
                {order.product}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                <Chip
                  size="small"
                  label={order.category}
                  sx={{
                    height: 20,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    backgroundColor: `${catColor}22`,
                    color: catColor,
                    border: `1px solid ${catColor}55`,
                  }}
                />
                <Typography
                  variant="caption"
                  className="mono-font"
                  sx={{ color: 'text.secondary' }}
                >
                  SKU: {order.sku || 'N/A'}
                </Typography>
              </Stack>
            </Box>

            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography
                className="mono-font"
                sx={{ fontSize: '0.84rem', color: '#cbd5e1', fontWeight: 600 }}
              >
                {order.quantity} × {formatCurrency(order.unitPrice)}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 1.5, borderColor: 'rgba(148, 163, 184, 0.12)' }} />

          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography sx={{ fontWeight: 700, color: '#94a3b8', fontSize: '0.85rem' }}>
              Total Order Amount
            </Typography>
            <Typography
              variant="h6"
              className="mono-font"
              sx={{ fontWeight: 800, color: '#34d399' }}
            >
              {formatCurrency(order.totalAmount)}
            </Typography>
          </Stack>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          justifyContent: 'space-between',
          borderTop: '1px solid rgba(148, 163, 184, 0.12)',
        }}
      >
        <Button
          color="error"
          variant="outlined"
          size="small"
          onClick={() => {
            onDeleteOrder(order.id);
            onClose();
          }}
        >
          Delete Order
        </Button>
        <Button variant="contained" size="small" onClick={onClose}>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}
