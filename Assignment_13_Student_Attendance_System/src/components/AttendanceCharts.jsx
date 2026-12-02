import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, UserCheck } from 'lucide-react';
import { formatShortDate } from '../utils/csvExport';

const truncateLabel = (str, max = 16) => {
  if (!str) return '';
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
};

const SubjectTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title">{item.subject}</div>
      <div className="tooltip-metric mono">
        Attendance: <strong>{item.attendancePercentage}%</strong>
      </div>
      <div className="tooltip-sub">
        {item.attended}/{item.totalClasses} entries across {item.sessionsCount} session(s)
      </div>
      <div className="tooltip-breakdown mono">
        <span className="text-emerald">P:{item.present}</span>
        <span className="text-rose">A:{item.absent}</span>
        <span className="text-amber">L:{item.late}</span>
        <span className="text-violet">PL:{item.internship}</span>
        <span className="text-cyan">E:{item.engagement}</span>
      </div>
    </div>
  );
};

const StudentTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title">
        {item.name} <span className="mono tooltip-id">({item.studentId})</span>
      </div>
      <div className="tooltip-metric mono">
        Attendance:{' '}
        <strong className={item.isBelowThreshold ? 'text-rose' : 'text-emerald'}>
          {item.attendancePercentage}%
        </strong>
        {item.isBelowThreshold && <span className="tooltip-alert-tag">Below Threshold</span>}
      </div>
      <div className="tooltip-sub">
        {item.department} · Sem {item.semester} · Sec {item.section}
      </div>
      <div className="tooltip-breakdown mono">
        <span className="text-emerald">P:{item.present}</span>
        <span className="text-rose">A:{item.absent}</span>
        <span className="text-amber">L:{item.late}</span>
        <span className="text-violet">PL:{item.internship}</span>
        <span className="text-cyan">E:{item.engagement}</span>
      </div>
    </div>
  );
};

const TrendTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title">{formatShortDate(item.date)}</div>
      <div className="tooltip-metric mono">
        Daily Rate: <strong>{item.attendancePercentage}%</strong>
      </div>
      <div className="tooltip-sub">
        {item.attended}/{item.totalClasses} attended · {item.subjectsCount} subject(s)
      </div>
      <div className="tooltip-breakdown mono">
        <span className="text-emerald">P:{item.present}</span>
        <span className="text-rose">A:{item.absent}</span>
        <span className="text-amber">L:{item.late}</span>
        <span className="text-violet">PL:{item.internship}</span>
        <span className="text-cyan">E:{item.engagement}</span>
      </div>
    </div>
  );
};

const StatusTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title">
        {item.code} — {item.name}
      </div>
      <div className="tooltip-metric mono">
        Count: <strong>{item.value}</strong> ({item.percentage}%)
      </div>
    </div>
  );
};

export const AttendanceCharts = React.memo(function AttendanceCharts({
  subjectSummaries,
  studentSummaries,
  dateSummaries,
  overallMetrics,
  threshold,
}) {
  const subjectChartData = useMemo(
    () =>
      subjectSummaries.map((s) => ({
        ...s,
        shortSubject: truncateLabel(s.subject, 16),
      })),
    [subjectSummaries]
  );

  const studentChartData = useMemo(() => {
    const active = studentSummaries.filter((s) => s.hasRecords);
    const firstNameCounts = new Map();
    for (const s of active) {
      const first = String(s.name || '').trim().split(/\s+/)[0] || s.studentId;
      const key = first.toLowerCase();
      firstNameCounts.set(key, (firstNameCounts.get(key) || 0) + 1);
    }

    const proposedLabels = active.map((s) => {
      const parts = String(s.name || '').trim().split(/\s+/).filter(Boolean);
      const first = parts[0] || s.studentId;
      if ((firstNameCounts.get(first.toLowerCase()) || 0) <= 1) {
        return first;
      }
      const lastInitial = parts.length > 1 ? parts[parts.length - 1][0]?.toUpperCase() : '';
      if (lastInitial) {
        return `${first} ${lastInitial}.`;
      }
      const suffix = String(s.studentId || '').split('-').pop() || s.studentId;
      return `${first} (${suffix})`;
    });

    const proposedCounts = new Map();
    for (const label of proposedLabels) {
      const key = label.toLowerCase();
      proposedCounts.set(key, (proposedCounts.get(key) || 0) + 1);
    }

    return active.map((s, idx) => {
      const proposed = proposedLabels[idx];
      let shortName = proposed;
      if ((proposedCounts.get(proposed.toLowerCase()) || 0) > 1) {
        const first = String(s.name || '').trim().split(/\s+/)[0] || s.studentId;
        const suffix = String(s.studentId || '').split('-').pop() || s.studentId;
        shortName = `${first} (${suffix})`;
      }
      return {
        ...s,
        shortName: truncateLabel(shortName, 16),
      };
    });
  }, [studentSummaries]);

  const activeStatusSlices = useMemo(
    () => overallMetrics.statusDistribution.filter((s) => s.value > 0),
    [overallMetrics.statusDistribution]
  );

  const trendChartData = useMemo(() => {
    const years = new Set(
      dateSummaries.map((d) => String(d.date || '').slice(0, 4)).filter(Boolean)
    );
    const spansMultipleYears = years.size > 1;
    return dateSummaries.map((d) => ({
      ...d,
      shortDate: spansMultipleYears ? d.date : String(d.date || '').slice(5),
    }));
  }, [dateSummaries]);

  if (overallMetrics.totalRecords === 0) {
    return null;
  }

  return (
    <div className="charts-grid">
      {/* 1. Bar Chart — Attendance % by Subject with Threshold ReferenceLine */}
      <div className="glass-card chart-card">
        <div className="chart-card-header">
          <div className="chart-title-wrap">
            <span className="chart-icon icon-indigo">
              <BarChart3 size={17} />
            </span>
            <div>
              <h3>Attendance % by Subject</h3>
              <p>Dashed line marks low-attendance threshold ({threshold}%)</p>
            </div>
          </div>
          <span className="chart-meta-pill mono">{subjectChartData.length} subjects</span>
        </div>

        <div className="chart-canvas">
          <ResponsiveContainer width="100%" height={290}>
            <BarChart
              data={subjectChartData}
              margin={{ top: 16, right: 16, left: -10, bottom: 28 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis
                dataKey="shortSubject"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                tickLine={false}
                angle={-15}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<SubjectTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
              <ReferenceLine
                y={threshold}
                stroke="#f43f5e"
                strokeDasharray="6 4"
                strokeWidth={1.8}
                label={{
                  value: `Threshold ${threshold}%`,
                  position: 'insideTopRight',
                  fill: '#fda4af',
                  fontSize: 11,
                }}
              />
              <Bar dataKey="attendancePercentage" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {subjectChartData.map((entry) => (
                  <Cell
                    key={entry.subject}
                    fill={
                      entry.attendancePercentage < threshold
                        ? '#f43f5e'
                        : entry.attendancePercentage < 75
                          ? '#f59e0b'
                          : '#6366f1'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Bar Chart — Individual Student Attendance % (Emerald >= threshold, Crimson < threshold) */}
      <div className="glass-card chart-card">
        <div className="chart-card-header">
          <div className="chart-title-wrap">
            <span className="chart-icon icon-emerald">
              <UserCheck size={17} />
            </span>
            <div>
              <h3>Individual Student Attendance %</h3>
              <p>Emerald ≥ {threshold}% · Crimson &lt; {threshold}% alert zone</p>
            </div>
          </div>
          <span className="chart-meta-pill mono">{studentChartData.length} active</span>
        </div>

        <div className="chart-canvas">
          <ResponsiveContainer width="100%" height={290}>
            <BarChart
              data={studentChartData}
              margin={{ top: 16, right: 16, left: -10, bottom: 28 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis
                dataKey="shortName"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                tickLine={false}
                angle={-15}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<StudentTooltip />} cursor={{ fill: 'rgba(16,185,129,0.08)' }} />
              <ReferenceLine
                y={threshold}
                stroke="#f43f5e"
                strokeDasharray="6 4"
                strokeWidth={1.8}
              />
              <Bar dataKey="attendancePercentage" radius={[8, 8, 0, 0]} maxBarSize={42}>
                {studentChartData.map((entry) => (
                  <Cell
                    key={entry.studentId}
                    fill={entry.isBelowThreshold ? '#f43f5e' : '#10b981'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Pie / Donut Chart — Status Distribution (P, A, L, PL, E) */}
      <div className="glass-card chart-card">
        <div className="chart-card-header">
          <div className="chart-title-wrap">
            <span className="chart-icon icon-violet">
              <PieChartIcon size={17} />
            </span>
            <div>
              <h3>Status Distribution (P · A · L · PL · E)</h3>
              <p>Breakdown across all {overallMetrics.totalRecords} marked attendance entries</p>
            </div>
          </div>
          <span className="chart-meta-pill mono">{overallMetrics.overallAttendanceRate}% rate</span>
        </div>

        <div className="donut-layout">
          <div className="donut-canvas-wrap">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={activeStatusSlices}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={96}
                  paddingAngle={3}
                  stroke="rgba(11, 15, 28, 0.9)"
                  strokeWidth={2}
                >
                  {activeStatusSlices.map((slice) => (
                    <Cell key={slice.code} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip content={<StatusTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center-label">
              <span className="donut-center-value mono">
                {overallMetrics.overallAttendanceRate}%
              </span>
              <span className="donut-center-sub">Overall</span>
            </div>
          </div>

          <div className="donut-legend-list">
            {overallMetrics.statusDistribution.map((item) => (
              <div key={item.code} className="donut-legend-row">
                <div className="donut-legend-left">
                  <span className="legend-swatch" style={{ backgroundColor: item.color }} />
                  <span className="mono legend-code">{item.code}</span>
                  <span className="legend-name">{item.shortLabel}</span>
                </div>
                <div className="donut-legend-right mono">
                  <strong>{item.value}</strong>
                  <span>{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Area Chart — Attendance Trend by Date */}
      <div className="glass-card chart-card">
        <div className="chart-card-header">
          <div className="chart-title-wrap">
            <span className="chart-icon icon-cyan">
              <TrendingUp size={17} />
            </span>
            <div>
              <h3>Attendance Trend by Date</h3>
              <p>Chronological daily attendance percentage across sessions</p>
            </div>
          </div>
          <span className="chart-meta-pill mono">{trendChartData.length} dates</span>
        </div>

        <div className="chart-canvas">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart
              data={trendChartData}
              margin={{ top: 16, right: 16, left: -10, bottom: 8 }}
            >
              <defs>
                <linearGradient id="attendanceAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis
                dataKey="shortDate"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<TrendTooltip />} />
              <ReferenceLine
                y={threshold}
                stroke="#f43f5e"
                strokeDasharray="6 4"
                strokeWidth={1.6}
              />
              <Area
                type="monotone"
                dataKey="attendancePercentage"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fill="url(#attendanceAreaGrad)"
                dot={{ r: 4, fill: '#0b0f1c', stroke: '#06b6d4', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#06b6d4', stroke: '#f8fafc', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
});

export default AttendanceCharts;
