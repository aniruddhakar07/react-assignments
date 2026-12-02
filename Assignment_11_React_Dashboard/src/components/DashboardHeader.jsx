import React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Button,
  Chip,
  Stack,
  Tooltip,
  Container,
} from '@mui/material';
import HubRoundedIcon from '@mui/icons-material/HubRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

export default function DashboardHeader({
  totalOrdersCount,
  filteredOrdersCount,
  onOpenCreateOrder,
  onExportCSV,
}) {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'rgba(9, 13, 22, 0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            py: 1.25,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          {/* Left: Brand Identity */}
          <Stack direction="row" spacing={1.75} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px -4px rgba(99, 102, 241, 0.55)',
              }}
            >
              <HubRoundedIcon sx={{ color: '#fff', fontSize: 25 }} />
            </Box>
            <Box>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    fontSize: '1.15rem',
                    letterSpacing: '-0.02em',
                    background: 'linear-gradient(90deg, #ffffff 0%, #cbd5e1 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  NexusOMS
                </Typography>
                <Chip
                  size="small"
                  icon={
                    <FiberManualRecordIcon
                      sx={{ fontSize: '9px !important', color: '#10b981 !important' }}
                    />
                  }
                  label="Live Telemetry"
                  sx={{
                    height: 22,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    color: '#34d399',
                  }}
                />
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                Enterprise Order Management & Revenue Analytics Suite
              </Typography>
            </Box>
          </Stack>

          {/* Right: Action Controls */}
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
            <Chip
              label={`Showing ${filteredOrdersCount} of ${totalOrdersCount} Orders`}
              size="small"
              sx={{
                display: { xs: 'none', md: 'inline-flex' },
                backgroundColor: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#cbd5e1',
                fontWeight: 600,
                px: 0.5,
              }}
            />

            <Tooltip title="Export currently filtered orders as a CSV report">
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FileDownloadOutlinedIcon fontSize="small" />}
                  onClick={onExportCSV}
                  disabled={filteredOrdersCount === 0}
                  sx={{
                    borderColor: 'rgba(6, 182, 212, 0.4)',
                    color: '#22d3ee',
                    fontSize: '0.8rem',
                    '&:hover': {
                      borderColor: '#06b6d4',
                      backgroundColor: 'rgba(6, 182, 212, 0.1)',
                    },
                  }}
                >
                  Export CSV
                </Button>
              </span>
            </Tooltip>

            <Button
              variant="contained"
              size="small"
              startIcon={<AddRoundedIcon />}
              onClick={onOpenCreateOrder}
              sx={{
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
                fontSize: '0.82rem',
                fontWeight: 700,
                px: 2,
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
                },
              }}
            >
              New Order
            </Button>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
