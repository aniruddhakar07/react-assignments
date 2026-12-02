import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import {
  markAttendance,
  saveAttendanceBatchAsync,
  setLowAttendanceThreshold,
  updateAttendanceRecord,
} from '../store/slices/attendanceSlice';
import { addStudent, deleteStudent, updateStudent } from '../store/slices/studentsSlice';
import { makeAttendanceKey } from '../data/constants';
import { setSimulateApiFailure, setSimulatedLatencyMs } from '../api/attendanceApi';

describe('attendanceSlice (statuses, duplicate prevention, threshold & async thunk)', () => {
  beforeEach(() => {
    setSimulatedLatencyMs(0);
    setSimulateApiFailure(false);
  });

  afterEach(() => {
    setSimulateApiFailure(false);
  });

  it('supports marking all 5 attendance statuses (P, A, L, PL, E)', () => {
    const store = createAppStore();
    const statuses = ['P', 'A', 'L', 'PL', 'E'];

    statuses.forEach((status, idx) => {
      store.dispatch(
        markAttendance({
          studentId: `BCA-2026-00${idx + 1}`,
          subject: 'Operating Systems',
          date: '2026-11-10',
          status,
          semester: 4,
          section: 'A',
          department: 'BCA',
        })
      );
    });

    const records = store.getState().attendance.records;
    expect(Object.keys(records)).toHaveLength(5);
    expect(records[makeAttendanceKey('BCA-2026-001', 'Operating Systems', '2026-11-10')].status).toBe('P');
    expect(records[makeAttendanceKey('BCA-2026-002', 'Operating Systems', '2026-11-10')].status).toBe('A');
    expect(records[makeAttendanceKey('BCA-2026-003', 'Operating Systems', '2026-11-10')].status).toBe('L');
    expect(records[makeAttendanceKey('BCA-2026-004', 'Operating Systems', '2026-11-10')].status).toBe('PL');
    expect(records[makeAttendanceKey('BCA-2026-005', 'Operating Systems', '2026-11-10')].status).toBe('E');
  });

  it('strictly prevents duplicate entries for the same student + subject + date unless updating', () => {
    const store = createAppStore();

    store.dispatch(
      markAttendance({
        studentId: 'BCA-2026-001',
        subject: 'Database Management Systems',
        date: '2026-11-12',
        status: 'P',
      })
    );

    // Attempt duplicate insert with allowUpdate: false (default)
    store.dispatch(
      markAttendance({
        studentId: 'BCA-2026-001',
        subject: 'Database Management Systems',
        date: '2026-11-12',
        status: 'A',
      })
    );

    const key = makeAttendanceKey('BCA-2026-001', 'Database Management Systems', '2026-11-12');
    expect(store.getState().attendance.records[key].status).toBe('P');
    expect(store.getState().attendance.duplicateWarning).not.toBeNull();
    expect(store.getState().attendance.error).toMatch(/Duplicate entry prevented/i);

    // Explicit update succeeds
    store.dispatch(
      updateAttendanceRecord({
        studentId: 'BCA-2026-001',
        subject: 'Database Management Systems',
        date: '2026-11-12',
        status: 'PL',
        note: 'Confirmed internship letter',
      })
    );
    expect(store.getState().attendance.records[key].status).toBe('PL');
    expect(store.getState().attendance.records[key].note).toBe('Confirmed internship letter');
    expect(store.getState().attendance.duplicateWarning).toBeNull();
  });

  it('clamps lowAttendanceThreshold between 10% and 95% with default 45%', () => {
    const store = createAppStore();
    expect(store.getState().attendance.lowAttendanceThreshold).toBe(45);

    store.dispatch(setLowAttendanceThreshold(75));
    expect(store.getState().attendance.lowAttendanceThreshold).toBe(75);

    store.dispatch(setLowAttendanceThreshold(3));
    expect(store.getState().attendance.lowAttendanceThreshold).toBe(10);

    store.dispatch(setLowAttendanceThreshold(120));
    expect(store.getState().attendance.lowAttendanceThreshold).toBe(95);
  });

  it('handles saveAttendanceBatchAsync pending, fulfilled, duplicate rejection, and API failure rejection', async () => {
    const store = createAppStore();

    // 1. Track pending state cleanly using a non-zero latency check
    setSimulatedLatencyMs(15);
    const pendingPromise = store.dispatch(
      saveAttendanceBatchAsync({
        date: '2026-11-15',
        subject: 'Computer Networks',
        semester: 4,
        section: 'A',
        department: 'BCA',
        allowUpdate: false,
        entries: [
          { studentId: 'BCA-2026-001', status: 'P' },
          { studentId: 'BCA-2026-002', status: 'L' },
        ],
      })
    );
    expect(store.getState().attendance.status).toBe('loading');

    const firstResult = await pendingPromise;
    expect(saveAttendanceBatchAsync.fulfilled.match(firstResult)).toBe(true);
    expect(store.getState().attendance.status).toBe('succeeded');
    expect(store.getState().attendance.lastSavedMeta.createdCount).toBe(2);

    // 2. Reject duplicate batch submission when allowUpdate is false
    setSimulatedLatencyMs(0);
    const dupResult = await store.dispatch(
      saveAttendanceBatchAsync({
        date: '2026-11-15',
        subject: 'Computer Networks',
        semester: 4,
        section: 'A',
        allowUpdate: false,
        entries: [{ studentId: 'BCA-2026-001', status: 'A' }],
      })
    );
    expect(saveAttendanceBatchAsync.rejected.match(dupResult)).toBe(true);
    expect(store.getState().attendance.status).toBe('failed');
    expect(store.getState().attendance.duplicateWarning?.code).toBe('DUPLICATE_ENTRIES');

    // Original record remained untouched
    const key1 = makeAttendanceKey('BCA-2026-001', 'Computer Networks', '2026-11-15');
    expect(store.getState().attendance.records[key1].status).toBe('P');

    // 3. Intentional update succeeds when allowUpdate is true
    const updateResult = await store.dispatch(
      saveAttendanceBatchAsync({
        date: '2026-11-15',
        subject: 'Computer Networks',
        semester: 4,
        section: 'A',
        allowUpdate: true,
        entries: [{ studentId: 'BCA-2026-001', status: 'E', note: 'Debate competition' }],
      })
    );
    expect(saveAttendanceBatchAsync.fulfilled.match(updateResult)).toBe(true);
    expect(store.getState().attendance.records[key1].status).toBe('E');
    expect(store.getState().attendance.lastSavedMeta.updatedCount).toBe(1);

    // 4. Rejects cleanly on simulated API failure
    setSimulateApiFailure(true);
    const apiErrResult = await store.dispatch(
      saveAttendanceBatchAsync({
        date: '2026-11-16',
        subject: 'Computer Networks',
        semester: 4,
        section: 'A',
        allowUpdate: false,
        entries: [{ studentId: 'BCA-2026-001', status: 'P' }],
      })
    );
    expect(saveAttendanceBatchAsync.rejected.match(apiErrResult)).toBe(true);
    expect(store.getState().attendance.error).toMatch(/Simulated API failure/i);
    expect(store.getState().attendance.lastFailedBatch).not.toBeNull();
  });

  it('maintains cross-slice integrity when a student is renamed or deleted', () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({ id: 'BCA-2026-009', name: 'Kiran', department: 'BCA', semester: 4, section: 'A', email: '' })
    );
    store.dispatch(
      markAttendance({
        studentId: 'BCA-2026-009',
        subject: 'Operating Systems',
        date: '2026-11-18',
        status: 'P',
        semester: 4,
        section: 'A',
        department: 'BCA',
      })
    );

    // Rename Student ID -> attendance record re-keys seamlessly
    store.dispatch(
      updateStudent({
        originalId: 'BCA-2026-009',
        updates: { id: 'BCA-2026-099' },
      })
    );
    expect(
      store.getState().attendance.records[
        makeAttendanceKey('BCA-2026-009', 'Operating Systems', '2026-11-18')
      ]
    ).toBeUndefined();
    expect(
      store.getState().attendance.records[
        makeAttendanceKey('BCA-2026-099', 'Operating Systems', '2026-11-18')
      ]?.status
    ).toBe('P');

    // Delete Student -> attendance record cascade-deletes cleanly
    store.dispatch(deleteStudent('BCA-2026-099'));
    expect(Object.keys(store.getState().attendance.records)).toHaveLength(0);
  });

  it('protects attendance records on sync updateStudent ID collision and normalizes metadata on valid rekey', () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({ id: 'BCA-2026-001', name: 'Aarav', department: 'BCA', semester: 4, section: 'A', email: '' })
    );
    store.dispatch(
      addStudent({ id: 'BCA-2026-002', name: 'Diya', department: 'BCA', semester: 4, section: 'A', email: '' })
    );

    store.dispatch(
      markAttendance({
        studentId: 'BCA-2026-001',
        subject: 'Operating Systems',
        date: '2026-11-20',
        status: 'P',
        semester: 4,
        section: 'A',
        department: 'BCA',
      })
    );
    store.dispatch(
      markAttendance({
        studentId: 'BCA-2026-002',
        subject: 'Operating Systems',
        date: '2026-11-20',
        status: 'A',
        semester: 4,
        section: 'A',
        department: 'BCA',
      })
    );

    // Colliding sync rename must NEVER overwrite BCA-2026-002's attendance or erase BCA-2026-001's
    store.dispatch(
      updateStudent({
        originalId: 'BCA-2026-001',
        updates: { id: 'BCA-2026-002' },
      })
    );

    const key1 = makeAttendanceKey('BCA-2026-001', 'Operating Systems', '2026-11-20');
    const key2 = makeAttendanceKey('BCA-2026-002', 'Operating Systems', '2026-11-20');
    expect(store.getState().students.error).toMatch(/already uses that ID/i);
    expect(store.getState().attendance.records[key1]?.status).toBe('P');
    expect(store.getState().attendance.records[key2]?.status).toBe('A');

    // Empty ID update must also be ignored safely
    store.dispatch(
      updateStudent({
        originalId: 'BCA-2026-001',
        updates: { id: '   ' },
      })
    );
    expect(store.getState().attendance.records[key1]?.status).toBe('P');

    // Valid rename + metadata update normalizes semester, section, and department
    store.dispatch(
      updateStudent({
        originalId: 'BCA-2026-001',
        updates: {
          id: ' bca-2026-010 ',
          semester: '5',
          section: ' b ',
          department: '  Computer Science (CS)  ',
        },
      })
    );
    const keyRenamed = makeAttendanceKey('BCA-2026-010', 'Operating Systems', '2026-11-20');
    expect(store.getState().attendance.records[key1]).toBeUndefined();
    expect(store.getState().attendance.records[keyRenamed]).toMatchObject({
      studentId: 'BCA-2026-010',
      status: 'P',
      semester: 5,
      section: 'B',
      department: 'Computer Science (CS)',
    });
  });
});
