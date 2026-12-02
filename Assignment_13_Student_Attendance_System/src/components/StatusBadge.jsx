import React from 'react';
import { Calculator } from 'lucide-react';
import { ATTENDANCE_STATUSES, ATTENDANCE_STATUS_ORDER } from '../data/constants';

export const StatusBadge = ({ status, showLabel = true, size = 'md' }) => {
  const meta = ATTENDANCE_STATUSES[status] || ATTENDANCE_STATUSES.A;
  return (
    <span
      className={`status-pill status-${meta.code.toLowerCase()} status-size-${size}`}
      title={`${meta.code} — ${meta.label}: ${meta.description}`}
    >
      <span className="status-dot" style={{ backgroundColor: meta.color }} />
      <span className="status-code mono">{meta.code}</span>
      {showLabel && <span className="status-label">{meta.shortLabel}</span>}
    </span>
  );
};

export const AttendanceFormulaLegend = ({ threshold = 45, compact = false }) => {
  return (
    <div className={`glass-card formula-legend ${compact ? 'formula-compact' : ''}`}>
      <div className="formula-header">
        <div className="formula-title-group">
          <span className="formula-icon">
            <Calculator size={16} />
          </span>
          <div>
            <h4>Attendance Formula & Status Legend</h4>
            <p className="formula-equation mono">
              Attendance % = (P + L + PL + E) / Total Marked × 100
              <span className="formula-threshold-chip">
                Alert &lt; {threshold}%
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="legend-pills-grid">
        {ATTENDANCE_STATUS_ORDER.map((code) => {
          const meta = ATTENDANCE_STATUSES[code];
          return (
            <div key={code} className="legend-item">
              <StatusBadge status={code} size="sm" />
              <span className="legend-meta">
                {meta.label}
                <small className={meta.countsAsAttended ? 'text-emerald' : 'text-rose'}>
                  {meta.countsAsAttended
                    ? code === 'L'
                      ? 'Attended (Late KPI)'
                      : code === 'PL' || code === 'E'
                        ? 'Excused (Attended)'
                        : 'Attended'
                    : 'Missed'}
                </small>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
