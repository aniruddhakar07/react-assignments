import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import {
  addStudent,
  deleteStudent,
  fetchStudentsAsync,
  saveStudentAsync,
  updateStudent,
} from '../store/slices/studentsSlice';
import { setSimulateApiFailure, setSimulatedLatencyMs } from '../api/attendanceApi';

describe('studentsSlice (sync reducers & createAsyncThunk)', () => {
  beforeEach(() => {
    setSimulatedLatencyMs(0);
    setSimulateApiFailure(false);
  });

  afterEach(() => {
    setSimulateApiFailure(false);
  });

  it('starts clean with 0 pre-seeded students', () => {
    const store = createAppStore();
    expect(store.getState().students.items).toEqual([]);
    expect(store.getState().students.error).toBeNull();
  });

  it('adds a student and normalizes Student ID, section, and email', () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({
        id: ' bca-2026-001 ',
        name: 'Aarav Sharma',
        department: 'BCA',
        semester: 4,
        section: 'a',
        email: 'AARAV@COLLEGE.EDU',
      })
    );

    const { items, error } = store.getState().students;
    expect(error).toBeNull();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: 'BCA-2026-001',
      name: 'Aarav Sharma',
      department: 'BCA',
      semester: 4,
      section: 'A',
      email: 'aarav@college.edu',
    });
  });

  it('prevents duplicate Student IDs (case-insensitive)', () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({
        id: 'BCA-2026-001',
        name: 'Aarav Sharma',
        department: 'BCA',
        semester: 4,
        section: 'A',
        email: 'aarav@college.edu',
      })
    );
    store.dispatch(
      addStudent({
        id: 'bca-2026-001',
        name: 'Duplicate Person',
        department: 'BCA',
        semester: 4,
        section: 'A',
        email: 'dup@college.edu',
      })
    );

    const { items, error } = store.getState().students;
    expect(items).toHaveLength(1);
    expect(items[0].name).toBe('Aarav Sharma');
    expect(error).toMatch(/Duplicate Student ID/i);
  });

  it('edits an existing student and blocks ID collisions with another student', () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({ id: 'BCA-2026-001', name: 'Aarav', department: 'BCA', semester: 4, section: 'A', email: '' })
    );
    store.dispatch(
      addStudent({ id: 'BCA-2026-002', name: 'Diya', department: 'BCA', semester: 4, section: 'A', email: '' })
    );

    // Valid edit
    store.dispatch(
      updateStudent({
        originalId: 'BCA-2026-001',
        updates: { name: 'Aarav S.', semester: 5, section: 'B' },
      })
    );
    expect(store.getState().students.items[0]).toMatchObject({
      id: 'BCA-2026-001',
      name: 'Aarav S.',
      semester: 5,
      section: 'B',
    });

    // Collision attempt
    store.dispatch(
      updateStudent({
        originalId: 'BCA-2026-001',
        updates: { id: 'BCA-2026-002' },
      })
    );
    expect(store.getState().students.error).toMatch(/already uses that ID/i);
    expect(store.getState().students.items[0].id).toBe('BCA-2026-001');
  });

  it('deletes a student cleanly', () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({ id: 'BCA-2026-001', name: 'Aarav', department: 'BCA', semester: 4, section: 'A', email: '' })
    );
    store.dispatch(
      addStudent({ id: 'BCA-2026-002', name: 'Diya', department: 'BCA', semester: 4, section: 'A', email: '' })
    );

    store.dispatch(deleteStudent('BCA-2026-001'));
    expect(store.getState().students.items).toHaveLength(1);
    expect(store.getState().students.items[0].id).toBe('BCA-2026-002');
  });

  it('handles saveStudentAsync fulfilled and rejected states via extraReducers', async () => {
    const store = createAppStore();

    // Fulfilled creation
    const res1 = await store.dispatch(
      saveStudentAsync({
        mode: 'create',
        student: {
          id: 'CS-2026-101',
          name: 'Ishaan Gupta',
          department: 'Computer Science (CS)',
          semester: 6,
          section: 'B',
          email: 'ishaan@college.edu',
        },
      })
    );
    expect(saveStudentAsync.fulfilled.match(res1)).toBe(true);
    expect(store.getState().students.items).toHaveLength(1);
    expect(store.getState().students.saving).toBe(false);

    // Rejected on duplicate Student ID
    const res2 = await store.dispatch(
      saveStudentAsync({
        mode: 'create',
        student: {
          id: 'CS-2026-101',
          name: 'Clone Student',
          department: 'Computer Science (CS)',
          semester: 6,
          section: 'B',
          email: 'clone@college.edu',
        },
      })
    );
    expect(saveStudentAsync.rejected.match(res2)).toBe(true);
    expect(store.getState().students.items).toHaveLength(1);
    expect(store.getState().students.error).toMatch(/already exists/i);

    // Rejected on simulated API failure during fetchStudentsAsync
    setSimulateApiFailure(true);
    const fetchRes = await store.dispatch(fetchStudentsAsync());
    expect(fetchStudentsAsync.rejected.match(fetchRes)).toBe(true);
    expect(store.getState().students.status).toBe('failed');
    expect(store.getState().students.error).toMatch(/Simulated API failure/i);
  });

  it('preserves createdAt on edit via saveStudentAsync and safely normalizes semester/section/department', async () => {
    const store = createAppStore();
    const originalCreatedAt = '2026-01-15T08:00:00.000Z';

    store.dispatch(
      addStudent({
        id: 'bca-2026-050',
        name: '  Riya Kapoor  ',
        department: '  BCA  ',
        semester: '6',
        section: ' c ',
        email: 'RIYA@COLLEGE.EDU',
        createdAt: originalCreatedAt,
      })
    );

    expect(store.getState().students.items[0]).toMatchObject({
      id: 'BCA-2026-050',
      name: 'Riya Kapoor',
      department: 'BCA',
      semester: 6,
      section: 'C',
      createdAt: originalCreatedAt,
    });

    const editRes = await store.dispatch(
      saveStudentAsync({
        mode: 'edit',
        originalId: 'BCA-2026-050',
        student: {
          id: 'BCA-2026-050',
          name: 'Riya K.',
          department: 'BCA',
          semester: 6,
          section: 'C',
          email: 'riya@college.edu',
        },
      })
    );
    expect(saveStudentAsync.fulfilled.match(editRes)).toBe(true);
    expect(store.getState().students.items[0].createdAt).toBe(originalCreatedAt);
    expect(store.getState().students.items[0].name).toBe('Riya K.');
  });
});
