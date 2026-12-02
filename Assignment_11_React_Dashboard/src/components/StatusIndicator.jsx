import React from 'react';
import { Box, Typography, Select, MenuItem, Tooltip } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import { ORDER_STATUSES, STATUS_META } from '../data/mockOrders';

export function getStatusIcon(status, fontSize = 15) {
  const meta = STATUS_META[status] || STATUS_META.Pending;
  const style = { fontSize, color: meta.color };
  switch (status) {
    case 'Completed':
      return <CheckCircleRoundedIcon sx={style} />;
    case 'Processing':
      return <AutorenewRoundedIcon sx={style} />;
    case 'Pending':
      return <ScheduleRoundedIcon sx={style} />;
    case 'Cancelled':
      return <CancelRoundedIcon sx={style} />;
    default:
      return <ScheduleRoundedIcon sx={style} />;
  }
}

export function StatusDot({ status, size = 9, pulse = false }) {
  const meta = STATUS_META[status] || STATUS_META.Pending;
  return (
    <Box
      component="span"
      className={pulse || status === 'Processing' ? 'status-dot-pulse' : ''}
      sx={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: meta.color,
        boxShadow: meta.glow,
        flexShrink: 0,
      }}
    />
  );
}

export function StatusBadge({ status, size = 'medium', showTooltip = true }) {
  const meta = STATUS_META[status] || STATUS_META.Pending;
  const isSmall = size === 'small';

  const badge = (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSmall ? 0.75 : 1,
        px: isSmall ? 1.1 : 1.4,
        py: isSmall ? 0.35 : 0.55,
        borderRadius: '999px',
        backgroundColor: meta.bg,
        border: `1px solid ${meta.border}`,
        color: meta.lightColor,
        fontWeight: 600,
        fontSize: isSmall ? '0.72rem' : '0.78rem',
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
      }}
    >
      <StatusDot status={status} size={isSmall ? 7 : 8.5} />
      <Typography
        component="span"
        sx={{
          fontSize: 'inherit',
          fontWeight: 700,
          color: meta.lightColor,
          letterSpacing: '0.01em',
        }}
      >
        {meta.label}
      </Typography>
    </Box>
  );

  if (!showTooltip) return badge;

  return (
    <Tooltip title={meta.description} arrow placement="top">
      {badge}
    </Tooltip>
  );
}

export function InteractiveStatusSelect({ status, onChange }) {
  const meta = STATUS_META[status] || STATUS_META.Pending;

  return (
    <Select
      size="small"
      value={status}
      onChange={(e) => {
        e.stopPropagation();
        onChange(e.target.value);
      }}
      onClick={(e) => e.stopPropagation()}
      renderValue={(selected) => <StatusBadge status={selected} size="small" showTooltip={false} />}
      sx={{
        minWidth: 138,
        backgroundColor: 'transparent',
        '& .MuiSelect-select': {
          py: 0.4,
          pl: 0.5,
          pr: '26px !important',
          display: 'flex',
          alignItems: 'center',
        },
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: 'transparent',
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: meta.border,
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: meta.color,
        },
        '& .MuiSvgIcon-root': {
          color: meta.lightColor,
          fontSize: 18,
          right: 4,
        },
      }}
    >
      {ORDER_STATUSES.map((st) => {
        const stMeta = STATUS_META[st];
        return (
          <MenuItem
            key={st}
            value={st}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              py: 1,
              fontSize: '0.82rem',
              fontWeight: 600,
            }}
          >
            <StatusDot status={st} size={8} />
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: stMeta.lightColor }}>
                {stMeta.label}
              </Typography>
            </Box>
          </MenuItem>
        );
      })}
    </Select>
  );
}
