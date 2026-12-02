import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  CalendarDays,
  CalendarRange,
  Download,
  List,
  RotateCcw,
  Users,
} from 'lucide-react';
import { SEMESTERS, getTodayISO } from '../data/constants';
import { resetReportFilters, setReportFilter } from '../store/slices/filtersSlice';
import {
  selectAttendanceRecordsArray,
  selectDailyReport,
  selectFilteredStudentSummaries,
  selectFilteredSubjectSummaries,
  selectLowAttendanceThreshold,
  selectMonthlyReport,
  selectReportFilters,
  selectStudentsList,
  selectSubjectsList,
  selectTotalStudentsCount,
} from '../store/selectors';
import { downloadCsvFile, formatShortDate } from '../utils/csvExport';
import { StatusBadge } from './StatusBadge';
import { EmptyStateCard } from './EmptyStateCard';

const REPORT_VIEWS = [
  { id: 'daily', label: 'Daily Report', icon: CalendarDays },
  { id: 'monthly', label: 'Monthly Report', icon: CalendarRange },
  { id: 'subject', label: 'By Subject Summary', icon: BookOpen },
  { id: 'student', label: 'By Student Summary', icon: Users },
];

export const ReportsView = ({ onAddStudent }) => {
  const dispatch = useDispatch();
  const totalStudents = useSelector(selectTotalStudentsCount);
  const students = useSelector(selectStudentsList);
  const subjects = useSelector(selectSubjectsList);
  const allRecords = useSelector(selectAttendanceRecordsArray);
  const reportFilters = useSelector(selectReportFilters);
  const dailyReport = useSelector(selectDailyReport);
  const monthlyReport = useSelector(selectMonthlyReport);
  const filteredSubjectSummaries = useSelector(selectFilteredSubjectSummaries);
  const filteredStudentSummaries = useSelector(selectFilteredStudentSummaries);
  const threshold = useSelector(selectLowAttendanceThreshold);

  const [dailyDetailMode, setDailyDetailMode] = useState('detailed'); // 'detailed' | 'grouped'

  // Collect all unique subject names from subjectsSlice + existing attendance records
  const subjectOptions = useMemo(() => {
    const names = new Set(subjects.map((s) => s.name));
    allRecords.forEach((r) => names.add(r.subject));
    return Array.from(names).sort();
  }, [subjects, allRecords]);

  // Sort student filter options cleanly by name, then ID
  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)),
    [students]
  );

  const hasInvertedDateRange = Boolean(
    reportFilters.startDate &&
      reportFilters.endDate &&
      reportFilters.startDate > reportFilters.endDate
  );

  const hasActiveFilters =
    reportFilters.studentId !== 'ALL' ||
    reportFilters.subject !== 'ALL' ||
    reportFilters.semester !== 'ALL' ||
    reportFilters.startDate !== '' ||
    reportFilters.endDate !== '';

  const handleExportCsv = () => {
    const view = reportFilters.reportView;
    const stamp = getTodayISO();

    if (view === 'daily') {
      if (dailyDetailMode === 'grouped') {
        downloadCsvFile(
          `attendance-daily-summary-${stamp}.csv`,
          [
            { key: 'date', label: 'Date' },
            { label: 'Subjects', accessor: (r) => r.subjects.join('; ') },
            { key: 'totalClasses', label: 'Total Marked' },
            { key: 'present', label: 'Present (P)' },
            { key: 'absent', label: 'Absent (A)' },
            { key: 'late', label: 'Late (L)' },
            { key: 'internship', label: 'Internship Placed (PL)' },
            { key: 'engagement', label: 'Official Engagement (E)' },
            { key: 'attended', label: 'Attended Total' },
            { label: 'Attendance %', accessor: (r) => `${r.attendancePercentage}%` },
          ],
          dailyReport.groups
        );
      } else {
        downloadCsvFile(
          `attendance-daily-report-${stamp}.csv`,
          [
            { key: 'date', label: 'Date' },
            { key: 'studentId', label: 'Student ID' },
            { key: 'studentName', label: 'Student Name' },
            { key: 'department', label: 'Department' },
            { key: 'semester', label: 'Semester' },
            { key: 'section', label: 'Section' },
            { key: 'subject', label: 'Subject' },
            { key: 'status', label: 'Status Code' },
            { key: 'statusLabel', label: 'Status Label' },
            { label: 'Counted Attended', accessor: (r) => (r.attended ? 'Yes' : 'No') },
            { key: 'note', label: 'Remark' },
          ],
          dailyReport.rows
        );
      }
      return;
    }

    if (view === 'monthly') {
      downloadCsvFile(
        `attendance-monthly-report-${stamp}.csv`,
        [
          { key: 'month', label: 'Month (YYYY-MM)' },
          { key: 'monthLabel', label: 'Month Label' },
          { key: 'daysCount', label: 'Session Days' },
          { key: 'subjectsCount', label: 'Subjects Held' },
          { key: 'uniqueStudents', label: 'Unique Students' },
          { key: 'totalClasses', label: 'Total Marked' },
          { key: 'present', label: 'Present (P)' },
          { key: 'absent', label: 'Absent (A)' },
          { key: 'late', label: 'Late (L)' },
          { key: 'internship', label: 'Internship (PL)' },
          { key: 'engagement', label: 'Engagement (E)' },
          { key: 'attended', label: 'Attended Total' },
          { label: 'Attendance %', accessor: (r) => `${r.attendancePercentage}%` },
        ],
        monthlyReport.months
      );
      return;
    }

    if (view === 'subject') {
      downloadCsvFile(
        `attendance-by-subject-${stamp}.csv`,
        [
          { key: 'subject', label: 'Subject' },
          { key: 'sessionsCount', label: 'Sessions' },
          { key: 'studentsCount', label: 'Unique Students' },
          { key: 'totalClasses', label: 'Total Marked' },
          { key: 'present', label: 'Present (P)' },
          { key: 'absent', label: 'Absent (A)' },
          { key: 'late', label: 'Late (L)' },
          { key: 'internship', label: 'Internship (PL)' },
          { key: 'engagement', label: 'Engagement (E)' },
          { key: 'attended', label: 'Attended Total' },
          { label: 'Attendance %', accessor: (r) => `${r.attendancePercentage}%` },
          {
            label: `Status (Threshold ${threshold}%)`,
            accessor: (r) => (r.isBelowThreshold ? 'Below Threshold' : 'Satisfactory'),
          },
        ],
        filteredSubjectSummaries
      );
      return;
    }

    downloadCsvFile(
      `attendance-by-student-${stamp}.csv`,
      [
        { key: 'studentId', label: 'Student ID' },
        { key: 'name', label: 'Student Name' },
        { key: 'department', label: 'Department' },
        { key: 'semester', label: 'Semester' },
        { key: 'section', label: 'Section' },
        { key: 'totalClasses', label: 'Total Marked' },
        { key: 'present', label: 'Present (P)' },
        { key: 'absent', label: 'Absent (A)' },
        { key: 'late', label: 'Late (L)' },
        { key: 'internship', label: 'Internship (PL)' },
        { key: 'engagement', label: 'Engagement (E)' },
        { key: 'attended', label: 'Attended Total' },
        { label: 'Attendance %', accessor: (r) => `${r.attendancePercentage}%` },
        {
          label: `Alert (< ${threshold}%)`,
          accessor: (r) => (r.isBelowThreshold ? 'LOW ATTENDANCE ALERT' : 'Good Standing'),
        },
      ],
      filteredStudentSummaries
    );
  };

  if (totalStudents === 0) {
    return (
      <section className="view-section">
        <EmptyStateCard
          title="No Attendance Reports Available Yet"
          description="Add students and record attendance sessions to generate filtered Daily, Monthly, Subject, and Student reports with 1-click CSV export."
          onAddStudent={onAddStudent}
        />
      </section>
    );
  }

  const activeCount =
    reportFilters.reportView === 'daily'
      ? dailyDetailMode === 'grouped'
        ? dailyReport.groups.length
        : dailyReport.rows.length
      : reportFilters.reportView === 'monthly'
        ? monthlyReport.months.length
        : reportFilters.reportView === 'subject'
          ? filteredSubjectSummaries.length
          : filteredStudentSummaries.length;

  return (
    <section className="view-section">
      {/* Report Mode Tabs + Export CSV */}
      <div className="glass-card reports-toolbar">
        <div className="section-header-row">
          <div>
            <h2>Attendance Reports &amp; CSV Export</h2>
            <p>
              Generate Daily, Monthly, Subject-wise, and Student-wise reports filtered by Student,
              Subject, Semester, and Date Range.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportCsv}
            disabled={activeCount === 0}
          >
            <Download size={16} />
            <span>Export CSV ({activeCount} rows)</span>
          </button>
        </div>

        <div className="report-subtabs">
          {REPORT_VIEWS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`subtab-btn ${reportFilters.reportView === tab.id ? 'active' : ''}`}
                onClick={() => dispatch(setReportFilter({ reportView: tab.id }))}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Multi-Filter Bar: Student, Subject, Semester, Start Date, End Date */}
        <div className="filter-grid-6">
          <div className="field-group">
            <label htmlFor="rep-student">Student</label>
            <select
              id="rep-student"
              className="form-control"
              value={reportFilters.studentId}
              onChange={(e) => dispatch(setReportFilter({ studentId: e.target.value }))}
            >
              <option value="ALL">All Students</option>
              {sortedStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id})
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="rep-subject">Subject</label>
            <select
              id="rep-subject"
              className="form-control"
              value={reportFilters.subject}
              onChange={(e) => dispatch(setReportFilter({ subject: e.target.value }))}
            >
              <option value="ALL">All Subjects</option>
              {subjectOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="rep-sem">Semester</label>
            <select
              id="rep-sem"
              className="form-control"
              value={reportFilters.semester}
              onChange={(e) => dispatch(setReportFilter({ semester: e.target.value }))}
            >
              <option value="ALL">All Semesters</option>
              {SEMESTERS.map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="rep-start">Start Date</label>
            <input
              id="rep-start"
              type="date"
              className="form-control mono"
              value={reportFilters.startDate}
              max={reportFilters.endDate || undefined}
              onChange={(e) => dispatch(setReportFilter({ startDate: e.target.value }))}
            />
          </div>

          <div className="field-group">
            <label htmlFor="rep-end">End Date</label>
            <input
              id="rep-end"
              type="date"
              className="form-control mono"
              value={reportFilters.endDate}
              min={reportFilters.startDate || undefined}
              onChange={(e) => dispatch(setReportFilter({ endDate: e.target.value }))}
            />
          </div>

          <div className="field-group field-reset-align">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => dispatch(resetReportFilters())}
              disabled={!hasActiveFilters}
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {hasInvertedDateRange && (
          <div className="date-range-notice" role="status">
            <div className="date-range-notice-left">
              <AlertTriangle size={15} />
              <span>
                Start Date (<span className="mono">{reportFilters.startDate}</span>) is after End
                Date (<span className="mono">{reportFilters.endDate}</span>), so no records match
                this range.
              </span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                dispatch(
                  setReportFilter({
                    startDate: reportFilters.endDate,
                    endDate: reportFilters.startDate,
                  })
                )
              }
            >
              <ArrowLeftRight size={13} />
              <span>Swap Dates</span>
            </button>
          </div>
        )}
      </div>

      {/* Filtered Totals Strip */}
      <div className="report-summary-strip glass-card">
        <div className="strip-stat">
          <span>Filtered Entries</span>
          <strong className="mono">{dailyReport.totals.totalClasses}</strong>
        </div>
        <div className="strip-stat">
          <span>Attendance Rate</span>
          <strong
            className={`mono ${
              dailyReport.totals.totalClasses > 0 &&
              dailyReport.totals.attendancePercentage < threshold
                ? 'text-rose'
                : 'text-emerald'
            }`}
          >
            {dailyReport.totals.attendancePercentage}%
          </strong>
        </div>
        <div className="strip-stat">
          <span>Present (P)</span>
          <strong className="mono text-emerald">{dailyReport.totals.present}</strong>
        </div>
        <div className="strip-stat">
          <span>Absent (A)</span>
          <strong className="mono text-rose">{dailyReport.totals.absent}</strong>
        </div>
        <div className="strip-stat">
          <span>Late (L)</span>
          <strong className="mono text-amber">{dailyReport.totals.late}</strong>
        </div>
        <div className="strip-stat">
          <span>Internship (PL)</span>
          <strong className="mono text-violet">{dailyReport.totals.internship}</strong>
        </div>
        <div className="strip-stat">
          <span>Engagement (E)</span>
          <strong className="mono text-cyan">{dailyReport.totals.engagement}</strong>
        </div>
      </div>

      {/* Report Data Tables */}
      <div className="glass-card table-card">
        {reportFilters.reportView === 'daily' && (
          <>
            <div className="table-subheader">
              <div className="table-subheader-left">
                <h3>Daily Attendance Report</h3>
                <span className="mono text-muted">
                  {dailyReport.groups.length} date(s) · {dailyReport.rows.length} entry row(s)
                </span>
              </div>
              <div className="segmented-toggle">
                <button
                  type="button"
                  className={dailyDetailMode === 'detailed' ? 'active' : ''}
                  onClick={() => setDailyDetailMode('detailed')}
                >
                  <List size={14} /> Detailed Log
                </button>
                <button
                  type="button"
                  className={dailyDetailMode === 'grouped' ? 'active' : ''}
                  onClick={() => setDailyDetailMode('grouped')}
                >
                  <CalendarDays size={14} /> Daily Totals
                </button>
              </div>
            </div>

            {dailyReport.rows.length === 0 ? (
              <div className="empty-table-state">
                <p>No attendance records match the selected filters.</p>
              </div>
            ) : dailyDetailMode === 'detailed' ? (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Subject</th>
                      <th>Status</th>
                      <th>Remark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailyReport.rows.map((row) => (
                      <tr key={row.key}>
                        <td className="mono">{formatShortDate(row.date)}</td>
                        <td>
                          <div className="student-name">{row.studentName}</div>
                          <div className="student-id mono">{row.studentId}</div>
                        </td>
                        <td>
                          <span className="class-chip mono">
                            {row.department} · S{row.semester}-{row.section}
                          </span>
                        </td>
                        <td>{row.subject}</td>
                        <td>
                          <StatusBadge status={row.status} size="sm" />
                        </td>
                        <td className="text-secondary">{row.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Subjects Covered</th>
                      <th>Marked</th>
                      <th>P</th>
                      <th>A</th>
                      <th>L</th>
                      <th>PL</th>
                      <th>E</th>
                      <th>Daily Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailyReport.groups.map((grp) => (
                      <tr key={grp.date}>
                        <td className="mono">{formatShortDate(grp.date)}</td>
                        <td>{grp.subjects.join(', ')}</td>
                        <td className="mono">{grp.totalClasses}</td>
                        <td className="mono text-emerald">{grp.present}</td>
                        <td className="mono text-rose">{grp.absent}</td>
                        <td className="mono text-amber">{grp.late}</td>
                        <td className="mono text-violet">{grp.internship}</td>
                        <td className="mono text-cyan">{grp.engagement}</td>
                        <td>
                          <span
                            className={`pct-badge mono ${
                              grp.attendancePercentage < threshold ? 'pct-alert' : 'pct-healthy'
                            }`}
                          >
                            {grp.attendancePercentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {reportFilters.reportView === 'monthly' && (
          <>
            <div className="table-subheader">
              <div className="table-subheader-left">
                <h3>Monthly Attendance Report</h3>
                <span className="mono text-muted">
                  Aggregated across {monthlyReport.months.length} month(s)
                </span>
              </div>
            </div>
            {monthlyReport.months.length === 0 ? (
              <div className="empty-table-state">
                <p>No monthly data matches the selected filters.</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Days Held</th>
                      <th>Subjects</th>
                      <th>Students</th>
                      <th>Total Marked</th>
                      <th>P</th>
                      <th>A</th>
                      <th>L</th>
                      <th>PL</th>
                      <th>E</th>
                      <th>Monthly %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyReport.months.map((m) => (
                      <tr key={m.month}>
                        <td>
                          <strong>{m.monthLabel}</strong>{' '}
                          <span className="mono text-muted">({m.month})</span>
                        </td>
                        <td className="mono">{m.daysCount}</td>
                        <td className="mono">{m.subjectsCount}</td>
                        <td className="mono">{m.uniqueStudents}</td>
                        <td className="mono">{m.totalClasses}</td>
                        <td className="mono text-emerald">{m.present}</td>
                        <td className="mono text-rose">{m.absent}</td>
                        <td className="mono text-amber">{m.late}</td>
                        <td className="mono text-violet">{m.internship}</td>
                        <td className="mono text-cyan">{m.engagement}</td>
                        <td>
                          <span
                            className={`pct-badge mono ${
                              m.attendancePercentage < threshold ? 'pct-alert' : 'pct-healthy'
                            }`}
                          >
                            {m.attendancePercentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {reportFilters.reportView === 'subject' && (
          <>
            <div className="table-subheader">
              <div className="table-subheader-left">
                <h3>Attendance Summary by Subject</h3>
                <span className="mono text-muted">
                  {filteredSubjectSummaries.length} subject(s)
                </span>
              </div>
            </div>
            {filteredSubjectSummaries.length === 0 ? (
              <div className="empty-table-state">
                <p>No subject attendance records match the selected filters.</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Sessions</th>
                      <th>Students</th>
                      <th>Marked</th>
                      <th>P</th>
                      <th>A</th>
                      <th>L</th>
                      <th>PL</th>
                      <th>E</th>
                      <th>Attendance %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubjectSummaries.map((sub) => (
                      <tr key={sub.subject}>
                        <td>
                          <strong>{sub.subject}</strong>
                        </td>
                        <td className="mono">{sub.sessionsCount}</td>
                        <td className="mono">{sub.studentsCount}</td>
                        <td className="mono">{sub.totalClasses}</td>
                        <td className="mono text-emerald">{sub.present}</td>
                        <td className="mono text-rose">{sub.absent}</td>
                        <td className="mono text-amber">{sub.late}</td>
                        <td className="mono text-violet">{sub.internship}</td>
                        <td className="mono text-cyan">{sub.engagement}</td>
                        <td>
                          <span
                            className={`pct-badge mono ${
                              sub.isBelowThreshold ? 'pct-alert' : 'pct-healthy'
                            }`}
                          >
                            {sub.isBelowThreshold && <AlertTriangle size={12} />}
                            {sub.attendancePercentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {reportFilters.reportView === 'student' && (
          <>
            <div className="table-subheader">
              <div className="table-subheader-left">
                <h3>Attendance Summary by Student</h3>
                <span className="mono text-muted">
                  {filteredStudentSummaries.length} student(s) · Alert &lt; {threshold}%
                </span>
              </div>
            </div>
            {filteredStudentSummaries.length === 0 ? (
              <div className="empty-table-state">
                <p>No student attendance records match the selected filters.</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Marked</th>
                      <th>P</th>
                      <th>A</th>
                      <th>L</th>
                      <th>PL</th>
                      <th>E</th>
                      <th>Attendance %</th>
                      <th>Standing</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudentSummaries.map((stu) => (
                      <tr key={stu.studentId}>
                        <td>
                          <div className="student-name">{stu.name}</div>
                          <div className="student-id mono">{stu.studentId}</div>
                        </td>
                        <td>
                          <span className="class-chip mono">
                            {stu.department} · S{stu.semester}-{stu.section}
                          </span>
                        </td>
                        <td className="mono">{stu.totalClasses}</td>
                        <td className="mono text-emerald">{stu.present}</td>
                        <td className="mono text-rose">{stu.absent}</td>
                        <td className="mono text-amber">{stu.late}</td>
                        <td className="mono text-violet">{stu.internship}</td>
                        <td className="mono text-cyan">{stu.engagement}</td>
                        <td>
                          <span
                            className={`pct-badge mono ${
                              stu.isBelowThreshold ? 'pct-alert' : 'pct-healthy'
                            }`}
                          >
                            {stu.attendancePercentage}%
                          </span>
                        </td>
                        <td>
                          {stu.isBelowThreshold ? (
                            <span className="standing-pill standing-alert">
                              <AlertTriangle size={12} /> Below {threshold}%
                            </span>
                          ) : (
                            <span className="standing-pill standing-good">Good Standing</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default ReportsView;
