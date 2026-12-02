import { createSelector } from '@reduxjs/toolkit';
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_ORDER,
  DEFAULT_LOW_ATTENDANCE_THRESHOLD,
  isStatusAttended,
  makeAttendanceKey,
} from '../data/constants';
import { formatMonthLabel } from '../utils/csvExport';

// Base Input Selectors
export const selectStudentsList = (state) => state.students.items;
export const selectTotalStudentsCount = (state) => state.students.items.length;
export const selectStudentsState = (state) => state.students;
export const selectAttendanceState = (state) => state.attendance;
export const selectAttendanceRecordsMap = (state) => state.attendance.records;
export const selectLowAttendanceThreshold = (state) => state.attendance.lowAttendanceThreshold;
export const selectSubjectsList = (state) => state.subjects.items;
export const selectSubjectsError = (state) => state.subjects.error;
export const selectDirectoryFilters = (state) => state.filters.directory;
export const selectRollCallFilters = (state) => state.filters.rollCall;
export const selectReportFilters = (state) => state.filters.reports;
export const selectActiveTab = (state) => state.filters.activeTab;

const roundOneDecimal = (num) => Number(num.toFixed(1));

const buildBucketCounters = (records) => {
  const counts = {
    totalClasses: 0,
    present: 0,
    absent: 0,
    late: 0,
    internship: 0,
    engagement: 0,
    attended: 0,
  };

  for (const rec of records) {
    counts.totalClasses += 1;
    if (rec.status === 'P') counts.present += 1;
    else if (rec.status === 'A') counts.absent += 1;
    else if (rec.status === 'L') counts.late += 1;
    else if (rec.status === 'PL') counts.internship += 1;
    else if (rec.status === 'E') counts.engagement += 1;

    if (isStatusAttended(rec.status)) {
      counts.attended += 1;
    }
  }

  const attendancePercentage =
    counts.totalClasses > 0
      ? roundOneDecimal((counts.attended / counts.totalClasses) * 100)
      : 0;

  return {
    ...counts,
    attendancePercentage,
  };
};

export const selectAttendanceRecordsArray = createSelector(
  [selectAttendanceRecordsMap],
  (recordsMap) => Object.values(recordsMap || {})
);

export const selectTotalRecordsCount = createSelector(
  [selectAttendanceRecordsArray],
  (records) => records.length
);

export const selectHasCustomSubjects = createSelector(
  [selectSubjectsList],
  (subjects) => subjects.some((sub) => Boolean(sub.isCustom))
);

export const selectCanResetWorkspace = createSelector(
  [
    selectTotalStudentsCount,
    selectTotalRecordsCount,
    selectHasCustomSubjects,
    selectLowAttendanceThreshold,
  ],
  (totalStudents, totalRecords, hasCustomSubjects, threshold) =>
    totalStudents > 0 ||
    totalRecords > 0 ||
    hasCustomSubjects ||
    threshold !== DEFAULT_LOW_ATTENDANCE_THRESHOLD
);

export const selectStudentsByIdMap = createSelector([selectStudentsList], (students) => {
  const map = {};
  for (const student of students) {
    map[student.id.toUpperCase()] = student;
  }
  return map;
});

/**
 * 1. Filtered Student Directory (search by Student ID, Name, or Email + Dept/Sem/Section)
 */
export const selectFilteredStudents = createSelector(
  [selectStudentsList, selectDirectoryFilters],
  (students, filters) => {
    const query = String(filters.search || '').trim().toLowerCase();

    return students
      .filter((student) => {
        if (filters.department !== 'ALL' && student.department !== filters.department) {
          return false;
        }
        if (
          filters.semester !== 'ALL' &&
          String(student.semester) !== String(filters.semester)
        ) {
          return false;
        }
        if (filters.section !== 'ALL' && student.section !== filters.section) {
          return false;
        }
        if (query) {
          const hay = `${student.id} ${student.name} ${student.email || ''}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => a.id.localeCompare(b.id));
  }
);

/**
 * Available subjects matching the current Roll Call department/semester filter
 */
export const selectAvailableRollCallSubjects = createSelector(
  [selectSubjectsList, selectRollCallFilters],
  (subjects, rollCall) => {
    const filtered = subjects.filter((sub) => {
      if (rollCall.department !== 'ALL' && sub.department !== rollCall.department) {
        return false;
      }
      if (rollCall.semester !== 'ALL' && String(sub.semester) !== String(rollCall.semester)) {
        return false;
      }
      return true;
    });
    return filtered.length > 0 ? filtered : subjects;
  }
);

/**
 * 2. Roll Call Class Roster merged with existing attendance records for (date, subject)
 */
export const selectClassRollCallRoster = createSelector(
  [selectStudentsList, selectAttendanceRecordsMap, selectRollCallFilters],
  (students, recordsMap, rollCall) => {
    const matchedStudents = students
      .filter((student) => {
        if (rollCall.department !== 'ALL' && student.department !== rollCall.department) {
          return false;
        }
        if (
          rollCall.semester !== 'ALL' &&
          String(student.semester) !== String(rollCall.semester)
        ) {
          return false;
        }
        if (rollCall.section !== 'ALL' && student.section !== rollCall.section) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.id.localeCompare(b.id));

    let existingCount = 0;

    const roster = matchedStudents.map((student) => {
      const key = makeAttendanceKey(student.id, rollCall.subject, rollCall.date);
      const existingRecord =
        rollCall.subject && rollCall.date ? recordsMap[key] || null : null;
      if (existingRecord) existingCount += 1;

      return {
        student,
        key,
        existingRecord,
        hasExistingRecord: Boolean(existingRecord),
      };
    });

    return {
      roster,
      totalInClass: roster.length,
      existingCount,
      hasExistingSession: existingCount > 0,
    };
  }
);

/**
 * 3. Overall Executive KPI Metrics across all statuses (P, A, L, PL, E)
 */
export const selectOverallMetrics = createSelector(
  [selectStudentsList, selectAttendanceRecordsArray],
  (students, records) => {
    const counters = buildBucketCounters(records);
    const uniqueDates = new Set(records.map((r) => r.date)).size;
    const uniqueSubjects = new Set(records.map((r) => r.subject)).size;

    const statusDistribution = ATTENDANCE_STATUS_ORDER.map((code) => {
      const meta = ATTENDANCE_STATUSES[code];
      const value =
        code === 'P'
          ? counters.present
          : code === 'A'
            ? counters.absent
            : code === 'L'
              ? counters.late
              : code === 'PL'
                ? counters.internship
                : counters.engagement;
      const percentage =
        counters.totalClasses > 0
          ? roundOneDecimal((value / counters.totalClasses) * 100)
          : 0;
      return {
        code,
        name: meta.label,
        shortLabel: meta.shortLabel,
        value,
        percentage,
        color: meta.color,
      };
    });

    return {
      totalStudents: students.length,
      totalRecords: counters.totalClasses,
      presentCount: counters.present,
      absentCount: counters.absent,
      lateCount: counters.late,
      internshipCount: counters.internship,
      engagementCount: counters.engagement,
      attendedCount: counters.attended,
      overallAttendanceRate: counters.attendancePercentage,
      uniqueDates,
      uniqueSubjects,
      statusDistribution,
    };
  }
);

/**
 * 4. Individual Student Attendance Summaries
 * Split threshold-independent grouping (selectBaseStudentStats) from thin O(N) threshold tagging
 * so dragging the Alert Threshold slider never re-groups attendance records.
 */
export const selectBaseStudentStats = createSelector(
  [selectStudentsList, selectAttendanceRecordsArray],
  (students, records) => {
    const grouped = new Map();
    for (const rec of records) {
      const id = String(rec.studentId).toUpperCase();
      if (!grouped.has(id)) grouped.set(id, []);
      grouped.get(id).push(rec);
    }

    return students
      .map((student) => {
        const studentRecords = grouped.get(student.id.toUpperCase()) || [];
        const counters = buildBucketCounters(studentRecords);
        const hasRecords = counters.totalClasses > 0;

        return {
          studentId: student.id,
          name: student.name,
          department: student.department,
          semester: student.semester,
          section: student.section,
          email: student.email,
          ...counters,
          hasRecords,
        };
      })
      .sort((a, b) => a.studentId.localeCompare(b.studentId));
  }
);

export const selectStudentAttendanceSummaries = createSelector(
  [selectBaseStudentStats, selectLowAttendanceThreshold],
  (baseStats, threshold) =>
    baseStats.map((item) => ({
      ...item,
      threshold,
      isBelowThreshold: item.hasRecords && item.attendancePercentage < threshold,
    }))
);

/**
 * 5. Low-Attendance Alert Students (strictly below configurable threshold, default < 45%)
 */
export const selectLowAttendanceStudents = createSelector(
  [selectStudentAttendanceSummaries],
  (summaries) =>
    summaries
      .filter((item) => item.isBelowThreshold)
      .sort((a, b) => a.attendancePercentage - b.attendancePercentage || a.studentId.localeCompare(b.studentId))
);

export const selectLowAttendanceCount = createSelector(
  [selectLowAttendanceStudents],
  (lowStudents) => lowStudents.length
);

/**
 * 6. Attendance Summaries Aggregated by Subject
 * Split threshold-independent grouping (selectBaseSubjectStats) from thin O(N) threshold tagging.
 */
export const selectBaseSubjectStats = createSelector(
  [selectAttendanceRecordsArray],
  (records) => {
    const grouped = new Map();
    for (const rec of records) {
      if (!grouped.has(rec.subject)) grouped.set(rec.subject, []);
      grouped.get(rec.subject).push(rec);
    }

    return Array.from(grouped.entries())
      .map(([subject, subjectRecords]) => {
        const counters = buildBucketCounters(subjectRecords);
        const sessionsCount = new Set(subjectRecords.map((r) => r.date)).size;
        const studentsCount = new Set(subjectRecords.map((r) => r.studentId)).size;
        return {
          subject,
          sessionsCount,
          studentsCount,
          ...counters,
        };
      })
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }
);

export const selectSubjectSummaries = createSelector(
  [selectBaseSubjectStats, selectLowAttendanceThreshold],
  (baseStats, threshold) =>
    baseStats.map((item) => ({
      ...item,
      isBelowThreshold: item.totalClasses > 0 && item.attendancePercentage < threshold,
    }))
);

/**
 * 7. Attendance Summaries Aggregated by Date (chronological ascending for Trend Charts)
 */
export const selectDateSummaries = createSelector([selectAttendanceRecordsArray], (records) => {
  const grouped = new Map();
  for (const rec of records) {
    if (!grouped.has(rec.date)) grouped.set(rec.date, []);
    grouped.get(rec.date).push(rec);
  }

  return Array.from(grouped.entries())
    .map(([date, dayRecords]) => {
      const counters = buildBucketCounters(dayRecords);
      const subjectsCount = new Set(dayRecords.map((r) => r.subject)).size;
      return {
        date,
        subjectsCount,
        ...counters,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
});

/**
 * 8. Filtered Attendance Records for Reports (Student, Subject, Semester, Date Range)
 * Filters raw records first before allocating enriched report objects.
 */
export const selectFilteredAttendanceRecords = createSelector(
  [selectAttendanceRecordsArray, selectStudentsByIdMap, selectReportFilters],
  (records, studentsById, reportFilters) => {
    const targetStudentId =
      reportFilters.studentId !== 'ALL'
        ? String(reportFilters.studentId).trim().toUpperCase()
        : null;
    const targetSubject = reportFilters.subject !== 'ALL' ? reportFilters.subject : null;
    const targetSemester =
      reportFilters.semester !== 'ALL' ? String(reportFilters.semester) : null;
    const { startDate, endDate } = reportFilters;

    return records
      .filter((rec) => {
        if (targetStudentId && String(rec.studentId).toUpperCase() !== targetStudentId) {
          return false;
        }
        if (targetSubject && rec.subject !== targetSubject) {
          return false;
        }
        if (startDate && rec.date < startDate) {
          return false;
        }
        if (endDate && rec.date > endDate) {
          return false;
        }
        if (targetSemester) {
          const student = studentsById[String(rec.studentId).toUpperCase()];
          const effectiveSemester = student?.semester ?? rec.semester;
          if (String(effectiveSemester) !== targetSemester) {
            return false;
          }
        }
        return true;
      })
      .map((rec) => {
        const student = studentsById[String(rec.studentId).toUpperCase()];
        const statusMeta = ATTENDANCE_STATUSES[rec.status] || ATTENDANCE_STATUSES.A;
        return {
          ...rec,
          studentName: student?.name || rec.studentId,
          department: student?.department || rec.department || '—',
          semester: student?.semester ?? rec.semester,
          section: student?.section || rec.section || '—',
          email: student?.email || '',
          statusLabel: statusMeta.label,
          attended: isStatusAttended(rec.status),
        };
      })
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          a.subject.localeCompare(b.subject) ||
          a.studentId.localeCompare(b.studentId)
      );
  }
);

/**
 * 9. Daily Attendance Report (filtered by student, subject, semester, date range)
 */
export const selectDailyReport = createSelector([selectFilteredAttendanceRecords], (rows) => {
  const byDate = new Map();
  for (const row of rows) {
    if (!byDate.has(row.date)) byDate.set(row.date, []);
    byDate.get(row.date).push(row);
  }

  const groups = Array.from(byDate.entries())
    .map(([date, dayRows]) => {
      const counters = buildBucketCounters(dayRows);
      const subjects = Array.from(new Set(dayRows.map((r) => r.subject))).sort();
      return {
        date,
        subjects,
        subjectsCount: subjects.length,
        ...counters,
        records: dayRows,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const totals = buildBucketCounters(rows);

  return {
    rows,
    groups,
    totals,
  };
});

/**
 * 10. Monthly Attendance Report (filtered by student, subject, semester, date range)
 */
export const selectMonthlyReport = createSelector([selectFilteredAttendanceRecords], (rows) => {
  const byMonth = new Map();
  for (const row of rows) {
    const month = String(row.date || '').slice(0, 7); // YYYY-MM
    if (!byMonth.has(month)) byMonth.set(month, []);
    byMonth.get(month).push(row);
  }

  const months = Array.from(byMonth.entries())
    .map(([month, monthRows]) => {
      const counters = buildBucketCounters(monthRows);
      const daysCount = new Set(monthRows.map((r) => r.date)).size;
      const subjectsCount = new Set(monthRows.map((r) => r.subject)).size;
      const uniqueStudents = new Set(monthRows.map((r) => r.studentId)).size;

      return {
        month,
        monthLabel: formatMonthLabel(month),
        daysCount,
        subjectsCount,
        uniqueStudents,
        ...counters,
        records: monthRows,
      };
    })
    .sort((a, b) => b.month.localeCompare(a.month));

  const totals = buildBucketCounters(rows);

  return {
    months,
    totals,
  };
});

/**
 * Report-scoped Subject & Student Summaries (respecting active report filters)
 */
const selectBaseFilteredSubjectStats = createSelector(
  [selectFilteredAttendanceRecords],
  (rows) => {
    const grouped = new Map();
    for (const row of rows) {
      if (!grouped.has(row.subject)) grouped.set(row.subject, []);
      grouped.get(row.subject).push(row);
    }

    return Array.from(grouped.entries())
      .map(([subject, list]) => {
        const counters = buildBucketCounters(list);
        return {
          subject,
          sessionsCount: new Set(list.map((r) => r.date)).size,
          studentsCount: new Set(list.map((r) => r.studentId)).size,
          ...counters,
        };
      })
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }
);

export const selectFilteredSubjectSummaries = createSelector(
  [selectBaseFilteredSubjectStats, selectLowAttendanceThreshold],
  (baseStats, threshold) =>
    baseStats.map((item) => ({
      ...item,
      isBelowThreshold: item.totalClasses > 0 && item.attendancePercentage < threshold,
    }))
);

const selectBaseFilteredStudentStats = createSelector(
  [selectFilteredAttendanceRecords],
  (rows) => {
    const grouped = new Map();
    for (const row of rows) {
      if (!grouped.has(row.studentId)) grouped.set(row.studentId, []);
      grouped.get(row.studentId).push(row);
    }

    return Array.from(grouped.entries())
      .map(([studentId, list]) => {
        const first = list[0];
        const counters = buildBucketCounters(list);
        return {
          studentId,
          name: first.studentName,
          department: first.department,
          semester: first.semester,
          section: first.section,
          ...counters,
        };
      })
      .sort((a, b) => a.studentId.localeCompare(b.studentId));
  }
);

export const selectFilteredStudentSummaries = createSelector(
  [selectBaseFilteredStudentStats, selectLowAttendanceThreshold],
  (baseStats, threshold) =>
    baseStats.map((item) => ({
      ...item,
      isBelowThreshold: item.totalClasses > 0 && item.attendancePercentage < threshold,
    }))
);
