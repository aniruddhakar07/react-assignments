import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import { addStudent } from '../store/slices/studentsSlice';
import { markAttendance, setLowAttendanceThreshold } from '../store/slices/attendanceSlice';
import {
  setDirectoryFilter,
  setReportFilter,
  setRollCallFilter,
} from '../store/slices/filtersSlice';
import {
  selectBaseStudentStats,
  selectBaseSubjectStats,
  selectClassRollCallRoster,
  selectDailyReport,
  selectDateSummaries,
  selectFilteredStudents,
  selectLowAttendanceStudents,
  selectMonthlyReport,
  selectOverallMetrics,
  selectStudentAttendanceSummaries,
  selectSubjectSummaries,
} from '../store/selectors';

const seedTestStore = () => {
  const store = createAppStore();

  const students = [
    { id: 'BCA-001', name: 'Aarav Sharma', department: 'BCA', semester: 4, section: 'A', email: 'aarav@edu.in' },
    { id: 'BCA-002', name: 'Rohan Verma', department: 'BCA', semester: 4, section: 'A', email: 'rohan@edu.in' },
    { id: 'BCA-003', name: 'Meera Nair', department: 'BCA', semester: 4, section: 'A', email: 'meera@edu.in' },
    { id: 'CS-101', name: 'Ishaan Gupta', department: 'Computer Science (CS)', semester: 6, section: 'B', email: 'ishaan@edu.in' },
  ];
  students.forEach((s) => store.dispatch(addStudent(s)));

  // BCA-001: 4/4 attended (P, L, PL, E) => 100.0%
  // BCA-002: 1/4 attended (A, A, A, P)  => 25.0%  (Strictly below default 45% alert threshold!)
  // BCA-003: 0 marked classes           => 0% but hasRecords: false (NOT falsely flagged!)
  // CS-101:  1/2 attended (A, L)        => 50.0%  (Above 45%, below 60% custom threshold!)
  const entries = [
    { studentId: 'BCA-001', subject: 'DBMS', date: '2026-10-20', status: 'P', semester: 4, section: 'A', department: 'BCA' },
    { studentId: 'BCA-001', subject: 'DBMS', date: '2026-10-25', status: 'L', semester: 4, section: 'A', department: 'BCA' },
    { studentId: 'BCA-001', subject: 'OS', date: '2026-11-05', status: 'PL', semester: 4, section: 'A', department: 'BCA' },
    { studentId: 'BCA-001', subject: 'OS', date: '2026-11-12', status: 'E', semester: 4, section: 'A', department: 'BCA' },

    { studentId: 'BCA-002', subject: 'DBMS', date: '2026-10-20', status: 'A', semester: 4, section: 'A', department: 'BCA' },
    { studentId: 'BCA-002', subject: 'DBMS', date: '2026-10-25', status: 'A', semester: 4, section: 'A', department: 'BCA' },
    { studentId: 'BCA-002', subject: 'OS', date: '2026-11-05', status: 'A', semester: 4, section: 'A', department: 'BCA' },
    { studentId: 'BCA-002', subject: 'OS', date: '2026-11-12', status: 'P', semester: 4, section: 'A', department: 'BCA' },

    { studentId: 'CS-101', subject: 'AI', date: '2026-11-05', status: 'A', semester: 6, section: 'B', department: 'Computer Science (CS)' },
    { studentId: 'CS-101', subject: 'AI', date: '2026-11-12', status: 'L', semester: 6, section: 'B', department: 'Computer Science (CS)' },
  ];

  entries.forEach((e) => store.dispatch(markAttendance(e)));
  return store;
};

describe('Memoized Redux Selectors (createSelector)', () => {
  it('computes overall metrics across P, A, L, PL, E with Attended = P + L + PL + E', () => {
    const store = seedTestStore();
    const metrics = selectOverallMetrics(store.getState());

    expect(metrics.totalStudents).toBe(4);
    expect(metrics.totalRecords).toBe(10);
    expect(metrics.presentCount).toBe(2);
    expect(metrics.absentCount).toBe(4);
    expect(metrics.lateCount).toBe(2);
    expect(metrics.internshipCount).toBe(1);
    expect(metrics.engagementCount).toBe(1);
    expect(metrics.attendedCount).toBe(6); // 2 + 2 + 1 + 1
    expect(metrics.overallAttendanceRate).toBe(60);
  });

  it('calculates per-student attendance % and detects low-attendance students for default (45%) and custom thresholds', () => {
    const store = seedTestStore();

    const summaries = selectStudentAttendanceSummaries(store.getState());
    const aarav = summaries.find((s) => s.studentId === 'BCA-001');
    const rohan = summaries.find((s) => s.studentId === 'BCA-002');
    const meera = summaries.find((s) => s.studentId === 'BCA-003');
    const ishaan = summaries.find((s) => s.studentId === 'CS-101');

    expect(aarav.attendancePercentage).toBe(100);
    expect(aarav.isBelowThreshold).toBe(false);

    expect(rohan.attendancePercentage).toBe(25);
    expect(rohan.isBelowThreshold).toBe(true);

    // 0 marked classes should NOT trigger false low-attendance alert
    expect(meera.hasRecords).toBe(false);
    expect(meera.isBelowThreshold).toBe(false);

    expect(ishaan.attendancePercentage).toBe(50);
    expect(ishaan.isBelowThreshold).toBe(false);

    // Default threshold = 45% -> only BCA-002 (25%) is flagged
    let lowList = selectLowAttendanceStudents(store.getState());
    expect(lowList.map((s) => s.studentId)).toEqual(['BCA-002']);

    // Raise threshold to 60% -> both BCA-002 (25%) and CS-101 (50%) are flagged, sorted ascending
    store.dispatch(setLowAttendanceThreshold(60));
    lowList = selectLowAttendanceStudents(store.getState());
    expect(lowList.map((s) => s.studentId)).toEqual(['BCA-002', 'CS-101']);

    // Lower threshold to 20% -> 0 students flagged
    store.dispatch(setLowAttendanceThreshold(20));
    expect(selectLowAttendanceStudents(store.getState())).toHaveLength(0);
  });

  it('aggregates summaries by Subject and by Date accurately', () => {
    const store = seedTestStore();

    const subjects = selectSubjectSummaries(store.getState());
    expect(subjects.map((s) => s.subject)).toEqual(['AI', 'DBMS', 'OS']);

    const dbms = subjects.find((s) => s.subject === 'DBMS');
    expect(dbms.totalClasses).toBe(4);
    expect(dbms.sessionsCount).toBe(2);
    expect(dbms.attended).toBe(2);
    expect(dbms.attendancePercentage).toBe(50);

    const os = subjects.find((s) => s.subject === 'OS');
    expect(os.internship).toBe(1);
    expect(os.engagement).toBe(1);
    expect(os.attendancePercentage).toBe(75); // 3 attended out of 4

    const dates = selectDateSummaries(store.getState());
    expect(dates.map((d) => d.date)).toEqual([
      '2026-10-20',
      '2026-10-25',
      '2026-11-05',
      '2026-11-12',
    ]);
    expect(dates[3].attendancePercentage).toBe(100); // E, P, L on 2026-11-12
  });

  it('filters Student Directory by search (ID or name), department, semester, and section', () => {
    const store = seedTestStore();

    store.dispatch(setDirectoryFilter({ search: 'rohan' }));
    expect(selectFilteredStudents(store.getState()).map((s) => s.id)).toEqual(['BCA-002']);

    store.dispatch(setDirectoryFilter({ search: 'CS-101' }));
    expect(selectFilteredStudents(store.getState()).map((s) => s.id)).toEqual(['CS-101']);

    store.dispatch(
      setDirectoryFilter({ search: '', department: 'BCA', semester: '4', section: 'A' })
    );
    expect(selectFilteredStudents(store.getState())).toHaveLength(3);
  });

  it('merges Roll Call roster with existing attendance for (subject, date)', () => {
    const store = seedTestStore();
    store.dispatch(
      setRollCallFilter({
        department: 'BCA',
        semester: '4',
        section: 'A',
        subject: 'DBMS',
        date: '2026-10-20',
      })
    );

    const rollCall = selectClassRollCallRoster(store.getState());
    expect(rollCall.totalInClass).toBe(3);
    expect(rollCall.existingCount).toBe(2);
    expect(rollCall.hasExistingSession).toBe(true);
    expect(rollCall.roster.find((r) => r.student.id === 'BCA-001').existingRecord?.status).toBe('P');
    expect(rollCall.roster.find((r) => r.student.id === 'BCA-003').existingRecord).toBeNull();
  });

  it('generates filtered Daily and Monthly reports by student, subject, semester, and date range', () => {
    const store = seedTestStore();

    // Unfiltered monthly report spans 2 months (2026-11 and 2026-10)
    const allMonthly = selectMonthlyReport(store.getState());
    expect(allMonthly.months.map((m) => m.month)).toEqual(['2026-11', '2026-10']);
    expect(allMonthly.totals.totalClasses).toBe(10);

    // Filter by Date Range (November only) + Semester 4 + Subject OS
    store.dispatch(
      setReportFilter({
        startDate: '2026-11-01',
        endDate: '2026-11-30',
        semester: '4',
        subject: 'OS',
        studentId: 'ALL',
      })
    );

    const filteredDaily = selectDailyReport(store.getState());
    expect(filteredDaily.rows).toHaveLength(4);
    expect(filteredDaily.groups.map((g) => g.date)).toEqual(['2026-11-12', '2026-11-05']);
    expect(filteredDaily.totals.attendancePercentage).toBe(75);

    const filteredMonthly = selectMonthlyReport(store.getState());
    expect(filteredMonthly.months).toHaveLength(1);
    expect(filteredMonthly.months[0].month).toBe('2026-11');
    expect(filteredMonthly.months[0].totalClasses).toBe(4);

    // Narrow further to a single student
    store.dispatch(setReportFilter({ studentId: 'BCA-001' }));
    const studentDaily = selectDailyReport(store.getState());
    expect(studentDaily.rows).toHaveLength(2);
    expect(studentDaily.totals.attendancePercentage).toBe(100);
  });

  it('memoizes base student and subject grouping across threshold changes', () => {
    const store = seedTestStore();

    const baseStudentsBefore = selectBaseStudentStats(store.getState());
    const baseSubjectsBefore = selectBaseSubjectStats(store.getState());

    store.dispatch(setLowAttendanceThreshold(70));

    const baseStudentsAfter = selectBaseStudentStats(store.getState());
    const baseSubjectsAfter = selectBaseSubjectStats(store.getState());

    expect(baseStudentsAfter).toBe(baseStudentsBefore);
    expect(baseSubjectsAfter).toBe(baseSubjectsBefore);
    expect(selectLowAttendanceStudents(store.getState()).map((s) => s.studentId)).toEqual([
      'BCA-002',
      'CS-101',
    ]);
  });
});
