import {
  DEFAULT_LOW_ATTENDANCE_THRESHOLD,
  DEFAULT_SUBJECTS,
  MAX_THRESHOLD,
  MIN_THRESHOLD,
  STORAGE_KEY,
} from '../../data/constants';

const PERSISTABLE_PREFIXES = ['students/', 'attendance/', 'subjects/'];

const canUseLocalStorage = () => {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
};

/**
 * Safely hydrates persisted Redux slices from localStorage.
 * Clean-Data Start: returns 0 pre-seeded students when storage is empty.
 */
export const loadPersistedState = () => {
  if (!canUseLocalStorage()) return undefined;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return undefined;

    const thresholdRaw = Number(parsed.lowAttendanceThreshold);
    const lowAttendanceThreshold = Number.isNaN(thresholdRaw)
      ? DEFAULT_LOW_ATTENDANCE_THRESHOLD
      : Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, Math.round(thresholdRaw)));

    return {
      students: {
        items: Array.isArray(parsed.students) ? parsed.students : [],
        status: 'idle',
        saving: false,
        error: null,
        lastSavedStudentId: null,
        lastFailedRequest: null,
      },
      attendance: {
        records:
          parsed.attendanceRecords && typeof parsed.attendanceRecords === 'object'
            ? parsed.attendanceRecords
            : {},
        lowAttendanceThreshold,
        status: 'idle',
        error: null,
        duplicateWarning: null,
        lastSavedMeta: null,
        lastFailedBatch: null,
      },
      subjects: {
        items:
          Array.isArray(parsed.subjects) && parsed.subjects.length > 0
            ? parsed.subjects
            : DEFAULT_SUBJECTS,
        error: null,
      },
    };
  } catch {
    return undefined;
  }
};

/**
 * Custom Redux Middleware: Automatically persists students, attendance records,
 * subjects, and configurable low-attendance threshold to localStorage
 * only when a persisted reference actually changes.
 */
export const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const prevState = storeApi.getState();
  const prevStudents = prevState.students.items;
  const prevRecords = prevState.attendance.records;
  const prevThreshold = prevState.attendance.lowAttendanceThreshold;
  const prevSubjects = prevState.subjects.items;

  const result = next(action);

  if (
    canUseLocalStorage() &&
    action &&
    typeof action.type === 'string' &&
    PERSISTABLE_PREFIXES.some((prefix) => action.type.startsWith(prefix)) &&
    !action.type.endsWith('/pending')
  ) {
    const state = storeApi.getState();
    const hasChanged =
      state.students.items !== prevStudents ||
      state.attendance.records !== prevRecords ||
      state.attendance.lowAttendanceThreshold !== prevThreshold ||
      state.subjects.items !== prevSubjects;

    if (hasChanged) {
      try {
        const snapshot = {
          students: state.students.items,
          attendanceRecords: state.attendance.records,
          lowAttendanceThreshold: state.attendance.lowAttendanceThreshold,
          subjects: state.subjects.items,
          updatedAt: new Date().toISOString(),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage quota or serialization issues silently
      }
    }
  }

  return result;
};
