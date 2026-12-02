import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppStore } from '../store/store';
import { loadPersistedState } from '../store/middleware/persistenceMiddleware';
import { addStudent, clearStudentError } from '../store/slices/studentsSlice';
import {
  clearAttendanceFeedback,
  markAttendance,
  setLowAttendanceThreshold,
} from '../store/slices/attendanceSlice';
import { addSubject, clearSubjectError } from '../store/slices/subjectsSlice';
import { setActiveTab, setDirectoryFilter } from '../store/slices/filtersSlice';
import { STORAGE_KEY } from '../data/constants';

const createMockStorage = () => {
  const map = new Map();
  return {
    getItem: vi.fn((key) => (map.has(key) ? map.get(key) : null)),
    setItem: vi.fn((key, value) => {
      map.set(key, String(value));
    }),
    removeItem: vi.fn((key) => {
      map.delete(key);
    }),
    clear: vi.fn(() => {
      map.clear();
    }),
  };
};

describe('persistenceMiddleware (reference-equality guard & hydration)', () => {
  const originalWindow = globalThis.window;
  let mockStorage;

  beforeEach(() => {
    mockStorage = createMockStorage();
    globalThis.window = { localStorage: mockStorage };
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  });

  it('persists only when students.items, attendance.records, threshold, or subjects.items reference changes', () => {
    const store = createAppStore();

    // Non-persistable filter actions -> 0 writes
    store.dispatch(setActiveTab('students'));
    store.dispatch(setDirectoryFilter({ search: 'Aarav' }));
    expect(mockStorage.setItem).not.toHaveBeenCalled();

    // No-op feedback / error clear actions -> 0 writes
    store.dispatch(clearStudentError());
    store.dispatch(clearAttendanceFeedback());
    store.dispatch(clearSubjectError());
    expect(mockStorage.setItem).not.toHaveBeenCalled();

    // Same-value threshold update (45 -> 45) -> 0 writes
    store.dispatch(setLowAttendanceThreshold(45));
    expect(mockStorage.setItem).not.toHaveBeenCalled();

    // Adding a student mutates students.items -> 1 write
    store.dispatch(
      addStudent({
        id: 'BCA-2026-001',
        name: 'Aarav',
        department: 'BCA',
        semester: 4,
        section: 'A',
        email: '',
      })
    );
    expect(mockStorage.setItem).toHaveBeenCalledTimes(1);

    // Duplicate student does NOT mutate students.items -> still 1 write
    store.dispatch(
      addStudent({
        id: 'BCA-2026-001',
        name: 'Duplicate',
        department: 'BCA',
        semester: 4,
        section: 'A',
        email: '',
      })
    );
    expect(mockStorage.setItem).toHaveBeenCalledTimes(1);

    // Valid markAttendance mutates attendance.records -> 2 writes
    store.dispatch(
      markAttendance({
        studentId: 'BCA-2026-001',
        subject: 'Operating Systems',
        date: '2026-11-25',
        status: 'P',
      })
    );
    expect(mockStorage.setItem).toHaveBeenCalledTimes(2);

    // Duplicate markAttendance blocked (no record mutation) -> still 2 writes
    store.dispatch(
      markAttendance({
        studentId: 'BCA-2026-001',
        subject: 'Operating Systems',
        date: '2026-11-25',
        status: 'A',
      })
    );
    expect(mockStorage.setItem).toHaveBeenCalledTimes(2);

    // Threshold change (45 -> 75) -> 3 writes
    store.dispatch(setLowAttendanceThreshold(75));
    expect(mockStorage.setItem).toHaveBeenCalledTimes(3);

    // Adding custom subject -> 4 writes
    store.dispatch(
      addSubject({
        code: 'BCA-490',
        name: 'Systems Design',
        department: 'BCA',
        semester: 4,
      })
    );
    expect(mockStorage.setItem).toHaveBeenCalledTimes(4);
  });

  it('hydrates saved state from localStorage and clamps lowAttendanceThreshold safely', () => {
    mockStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        students: [
          {
            id: 'BCA-2026-001',
            name: 'Aarav',
            department: 'BCA',
            semester: 4,
            section: 'A',
            email: '',
          },
        ],
        attendanceRecords: {},
        lowAttendanceThreshold: 140,
        subjects: [{ code: 'CS-101', name: 'Discrete Mathematics', department: 'Computer Science (CS)', semester: 1 }],
      })
    );

    const hydrated = loadPersistedState();
    expect(hydrated.students.items).toHaveLength(1);
    expect(hydrated.attendance.lowAttendanceThreshold).toBe(95);
    expect(hydrated.subjects.items).toHaveLength(1);
  });
});
