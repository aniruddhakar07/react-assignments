import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { MAX_THRESHOLD, MIN_THRESHOLD } from '../data/constants';
import { setLowAttendanceThreshold } from '../store/slices/attendanceSlice';
import {
  selectDateSummaries,
  selectLowAttendanceStudents,
  selectLowAttendanceThreshold,
  selectOverallMetrics,
  selectStudentAttendanceSummaries,
  selectSubjectSummaries,
} from '../store/selectors';
import { AttendanceFormulaLegend } from './StatusBadge';
import { EmptyStateCard } from './EmptyStateCard';

const AttendanceCharts = lazy(() => import('./AttendanceCharts'));

export const DashboardView = ({
  onAddStudent,
  onInspectStudentReport,
  onJumpToMarkAttendance,
}) => {
  const dispatch = useDispatch();
  const overallMetrics = useSelector(selectOverallMetrics);
  const studentSummaries = useSelector(selectStudentAttendanceSummaries);
  const lowAttendanceStudents = useSelector(selectLowAttendanceStudents);
  const subjectSummaries = useSelector(selectSubjectSummaries);
  const dateSummaries = useSelector(selectDateSummaries);
  const threshold = useSelector(selectLowAttendanceThreshold);

  const [thresholdInput, setThresholdInput] = useState(String(threshold));

  useEffect(() => {
    setThresholdInput(String(threshold));
  }, [threshold]);

  const handleThresholdInputChange = (e) => {
    const raw = e.target.value;
    setThresholdInput(raw);
    if (raw.trim() === '') return;
    const parsed = Number(raw);
    if (!Number.isNaN(parsed) && parsed >= MIN_THRESHOLD && parsed <= MAX_THRESHOLD) {
      dispatch(setLowAttendanceThreshold(parsed));
    }
  };

  const commitThresholdInput = () => {
    const trimmed = thresholdInput.trim();
    const parsed = Number(trimmed);
    if (trimmed === '' || Number.isNaN(parsed)) {
      setThresholdInput(String(threshold));
      return;
    }
    const clamped = Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, Math.round(parsed)));
    dispatch(setLowAttendanceThreshold(clamped));
    setThresholdInput(String(clamped));
  };

  const hasStudents = overallMetrics.totalStudents > 0;
  const hasRecords = overallMetrics.totalRecords > 0;

  return (
    <section className="view-section">
      {/* Empty State Banner when 0 students */}
      {!hasStudents && <EmptyStateCard onAddStudent={onAddStudent} />}

      {/* Executive KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="glass-card kpi-card kpi-indigo">
          <div className="kpi-top">
            <span className="kpi-label">Total Students</span>
            <span className="kpi-icon-badge icon-indigo">
              <Users size={18} />
            </span>
          </div>
          <div className="kpi-value mono">{overallMetrics.totalStudents}</div>
          <div className="kpi-sub">
            {overallMetrics.uniqueSubjects} active subject(s) · {overallMetrics.uniqueDates} date(s)
          </div>
        </div>

        <div className="glass-card kpi-card kpi-emerald">
          <div className="kpi-top">
            <span className="kpi-label">Present (P)</span>
            <span className="kpi-icon-badge icon-emerald">
              <UserCheck size={18} />
            </span>
          </div>
          <div className="kpi-value mono text-emerald">{overallMetrics.presentCount}</div>
          <div className="kpi-sub">On-time class attendance entries</div>
        </div>

        <div className="glass-card kpi-card kpi-rose">
          <div className="kpi-top">
            <span className="kpi-label">Absent (A)</span>
            <span className="kpi-icon-badge icon-rose">
              <UserX size={18} />
            </span>
          </div>
          <div className="kpi-value mono text-rose">{overallMetrics.absentCount}</div>
          <div className="kpi-sub">Unexcused missed class entries</div>
        </div>

        <div className="glass-card kpi-card kpi-amber">
          <div className="kpi-top">
            <span className="kpi-label">Late (L)</span>
            <span className="kpi-icon-badge icon-amber">
              <Clock size={18} />
            </span>
          </div>
          <div className="kpi-value mono text-amber">{overallMetrics.lateCount}</div>
          <div className="kpi-sub">Tracked in Late KPI &amp; counted attended</div>
        </div>

        <div className="glass-card kpi-card kpi-violet">
          <div className="kpi-top">
            <span className="kpi-label">Excused (PL &amp; E)</span>
            <span className="kpi-icon-badge icon-violet">
              <Briefcase size={18} />
            </span>
          </div>
          <div className="kpi-split-values mono">
            <div>
              <span className="text-violet">{overallMetrics.internshipCount}</span>
              <small>PL Internship</small>
            </div>
            <span className="kpi-divider" />
            <div>
              <span className="text-cyan">{overallMetrics.engagementCount}</span>
              <small>E Engagement</small>
            </div>
          </div>
          <div className="kpi-sub">Both counted as excused / present</div>
        </div>

        <div className="glass-card kpi-card kpi-cyan">
          <div className="kpi-top">
            <span className="kpi-label">Overall Attendance</span>
            <span className="kpi-icon-badge icon-cyan">
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="kpi-value mono">
            {overallMetrics.overallAttendanceRate}
            <span className="kpi-unit">%</span>
          </div>
          <div className="kpi-sub">
            {overallMetrics.attendedCount} attended / {overallMetrics.totalRecords} total marked
          </div>
        </div>
      </div>

      {/* Low-Attendance Alert Card with Live Configurable Threshold */}
      <div
        className={`glass-card alert-panel ${
          lowAttendanceStudents.length > 0 ? 'alert-panel-active' : 'alert-panel-healthy'
        }`}
      >
        <div className="alert-panel-header">
          <div className="alert-title-group">
            <span
              className={`alert-icon-box ${
                lowAttendanceStudents.length > 0 ? 'icon-rose' : 'icon-emerald'
              }`}
            >
              {lowAttendanceStudents.length > 0 ? (
                <AlertTriangle size={20} />
              ) : (
                <ShieldCheck size={20} />
              )}
            </span>
            <div>
              <div className="alert-heading-row">
                <h3>Low-Attendance Alert Monitor</h3>
                <span
                  className={`alert-count-badge mono ${
                    lowAttendanceStudents.length > 0 ? 'badge-rose' : 'badge-emerald'
                  }`}
                >
                  {lowAttendanceStudents.length} Flagged (&lt; {threshold}%)
                </span>
              </div>
              <p>
                Automatically highlights any student whose attendance percentage drops strictly
                below the configured threshold.
              </p>
            </div>
          </div>

          <div className="threshold-control-box">
            <div className="threshold-label-row">
              <label htmlFor="threshold-slider">Alert Threshold</label>
              <div className="threshold-input-wrap">
                <input
                  id="threshold-number"
                  type="number"
                  min={MIN_THRESHOLD}
                  max={MAX_THRESHOLD}
                  value={thresholdInput}
                  onChange={handleThresholdInputChange}
                  onBlur={commitThresholdInput}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitThresholdInput();
                    }
                  }}
                  className="threshold-number-input mono"
                  aria-label="Low attendance alert threshold percentage"
                />
                <span className="mono">%</span>
              </div>
            </div>
            <input
              id="threshold-slider"
              type="range"
              min={MIN_THRESHOLD}
              max={MAX_THRESHOLD}
              step={1}
              value={threshold}
              onChange={(e) => dispatch(setLowAttendanceThreshold(Number(e.target.value)))}
              className="threshold-slider"
            />
            <div className="threshold-ticks mono">
              <span>{MIN_THRESHOLD}%</span>
              <span>Default: 45%</span>
              <span>{MAX_THRESHOLD}%</span>
            </div>
          </div>
        </div>

        {lowAttendanceStudents.length > 0 ? (
          <div className="flagged-students-grid">
            {lowAttendanceStudents.map((item) => (
              <div key={item.studentId} className="flagged-student-card">
                <div className="flagged-card-top">
                  <div>
                    <div className="flagged-name">{item.name}</div>
                    <div className="flagged-meta mono">
                      {item.studentId} · {item.department} · Sem {item.semester}-{item.section}
                    </div>
                  </div>
                  <span className="flagged-pct-pill mono">{item.attendancePercentage}%</span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill progress-rose"
                    style={{ width: `${Math.min(100, item.attendancePercentage)}%` }}
                  />
                </div>

                <div className="flagged-card-bottom">
                  <div className="mini-counts mono">
                    <span className="text-emerald">P:{item.present}</span>
                    <span className="text-rose">A:{item.absent}</span>
                    <span className="text-amber">L:{item.late}</span>
                    <span className="text-violet">PL:{item.internship}</span>
                    <span className="text-cyan">E:{item.engagement}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-link-sm"
                    onClick={() => onInspectStudentReport(item.studentId)}
                  >
                    <span>Inspect Report</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="alert-healthy-row">
            <CheckCircle2 size={18} className="text-emerald" />
            <span>
              {hasRecords
                ? `All Clear — No students are currently below the ${threshold}% attendance threshold.`
                : 'No attendance records logged yet. Mark roll call to activate real-time low-attendance monitoring.'}
            </span>
            {hasStudents && !hasRecords && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={onJumpToMarkAttendance}
              >
                Take Roll Call
              </button>
            )}
          </div>
        )}
      </div>

      {/* Formula Legend */}
      <AttendanceFormulaLegend threshold={threshold} />

      {/* Lightweight placeholder on Clean-Data Start; lazy-load Recharts only when records exist */}
      {!hasRecords ? (
        <div className="glass-card charts-empty-placeholder">
          <BarChart3 size={28} className="text-muted" />
          <h4>Interactive Charts Ready</h4>
          <p>
            Mark your first roll call session to unlock live Subject Attendance %, Individual
            Student %, Status Distribution, and Date Trend charts.
          </p>
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="glass-card charts-empty-placeholder">
              <Loader2 size={24} className="spin text-indigo" />
              <p>Loading interactive charts…</p>
            </div>
          }
        >
          <AttendanceCharts
            subjectSummaries={subjectSummaries}
            studentSummaries={studentSummaries}
            dateSummaries={dateSummaries}
            overallMetrics={overallMetrics}
            threshold={threshold}
          />
        </Suspense>
      )}
    </section>
  );
};
