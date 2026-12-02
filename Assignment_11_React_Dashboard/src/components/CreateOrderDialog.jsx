import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Stack,
  Typography,
  IconButton,
  Box,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AddShoppingCartRoundedIcon from '@mui/icons-material/AddShoppingCartRounded';
import {
  ORDER_CATEGORIES,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PRODUCT_CATALOG,
  formatDateISO,
} from '../data/mockOrders';
import { formatCurrency } from '../utils/analytics';
import { StatusDot } from './StatusIndicator';

export default function CreateOrderDialog({ open, onClose, onCreateOrder, nextOrderNumber }) {
  const defaultCategory = ORDER_CATEGORIES[0];

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    company: '',
    category: defaultCategory,
    product: '',
    sku: '',
    unitPrice: '',
    quantity: 1,
    orderDate: formatDateISO(new Date()),
    status: 'Completed',
    paymentMethod: PAYMENT_METHODS[0],
    shippingCity: '',
    priority: 'Express',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setErrors({});
    }
  }, [open]);

  const handleCategorySelect = (newCategory) => {
    setFormData((prev) => ({
      ...prev,
      category: newCategory,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (!formData.customerEmail.trim()) newErrors.customerEmail = 'Customer email is required';
    if (!formData.product.trim()) newErrors.product = 'Product name is required';
    if (Number(formData.quantity) < 1) newErrors.quantity = 'Min 1';
    if (!formData.unitPrice || Number(formData.unitPrice) <= 0) newErrors.unitPrice = 'Must be > 0';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const quantity = Number(formData.quantity);
    const unitPrice = Number(formData.unitPrice);

    onCreateOrder({
      id: `ORD-${nextOrderNumber}`,
      customerId: `CUST-${Math.floor(100 + Math.random() * 899)}`,
      customerName: formData.customerName.trim(),
      customerEmail: formData.customerEmail.trim(),
      company: formData.company.trim(),
      category: formData.category,
      product: formData.product.trim(),
      sku: formData.sku.trim(),
      quantity,
      unitPrice,
      totalAmount: quantity * unitPrice,
      orderDate: formData.orderDate,
      status: formData.status,
      paymentMethod: formData.paymentMethod,
      shippingCity: formData.shippingCity.trim(),
      priority: formData.priority,
    });

    setFormData({
      customerName: '',
      customerEmail: '',
      company: '',
      category: defaultCategory,
      product: '',
      sku: '',
      unitPrice: '',
      quantity: 1,
      orderDate: formatDateISO(new Date()),
      status: 'Completed',
      paymentMethod: PAYMENT_METHODS[0],
      shippingCity: '',
      priority: 'Express',
    });
    onClose();
  };

  const calculatedTotal =
    Math.max(0, Number(formData.quantity) || 0) *
    Math.max(0, Number(formData.unitPrice) || 0);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        component: 'form',
        onSubmit: handleSubmit,
        sx: {
          borderRadius: 3.5,
          backgroundColor: '#0f172a',
          border: '1px solid rgba(148, 163, 184, 0.2)',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <AddShoppingCartRoundedIcon sx={{ color: '#818cf8' }} />
          <Box>
            <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>
              Create New Order (#ORD-{nextOrderNumber})
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              New orders immediately update all KPI widgets, Line Chart, and Status Pie Chart
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={onClose} size="small">
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5 }}>
        <Grid container spacing={2} sx={{ mt: 0.2 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Customer Full Name *"
              placeholder="e.g. Jordan Vance"
              value={formData.customerName}
              error={Boolean(errors.customerName)}
              helperText={errors.customerName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, customerName: e.target.value }))
              }
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Customer Email *"
              placeholder="e.g. jordan@acme.io"
              value={formData.customerEmail}
              error={Boolean(errors.customerEmail)}
              helperText={errors.customerEmail}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, customerEmail: e.target.value }))
              }
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Company / Organization"
              placeholder="e.g. Acme Cloud Corp"
              value={formData.company}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, company: e.target.value }))
              }
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Order Date"
              InputLabelProps={{ shrink: true }}
              value={formData.orderDate}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, orderDate: e.target.value }))
              }
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Product Category</InputLabel>
              <Select
                label="Product Category"
                value={formData.category}
                onChange={(e) => handleCategorySelect(e.target.value)}
              >
                {ORDER_CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Product Name *"
              placeholder="e.g. MacBook Pro M4 / Custom Item"
              value={formData.product}
              error={Boolean(errors.product)}
              helperText={errors.product}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, product: e.target.value }))
              }
            />
          </Grid>

          <Grid item xs={6} sm={4}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Quantity"
              inputProps={{ min: 1, max: 100 }}
              value={formData.quantity}
              error={Boolean(errors.quantity)}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, quantity: e.target.value }))
              }
            />
          </Grid>

          <Grid item xs={6} sm={4}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Unit Price ($)"
              value={formData.unitPrice}
              error={Boolean(errors.unitPrice)}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, unitPrice: e.target.value }))
              }
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Order Status</InputLabel>
              <Select
                label="Order Status"
                value={formData.status}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, status: e.target.value }))
                }
              >
                {ORDER_STATUSES.map((st) => (
                  <MenuItem key={st} value={st}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <StatusDot status={st} size={8} />
                      <span>{st}</span>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Payment Method</InputLabel>
              <Select
                label="Payment Method"
                value={formData.paymentMethod}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, paymentMethod: e.target.value }))
                }
              >
                {PAYMENT_METHODS.map((pm) => (
                  <MenuItem key={pm} value={pm}>
                    {pm}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Shipping Destination"
              value={formData.shippingCity}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, shippingCity: e.target.value }))
              }
            />
          </Grid>
        </Grid>

        {/* Calculated Order Total Preview */}
        <Box
          sx={{
            mt: 2.5,
            p: 1.75,
            borderRadius: 2.5,
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#c7d2fe' }}>
            Calculated Order Total
          </Typography>
          <Typography
            variant="h6"
            className="mono-font"
            sx={{ fontWeight: 800, color: '#34d399' }}
          >
            {formatCurrency(calculatedTotal)}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: '1px solid rgba(148, 163, 184, 0.12)',
        }}
      >
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button type="submit" variant="contained">
          Create Order
        </Button>
      </DialogActions>
    </Dialog>
  );
}
