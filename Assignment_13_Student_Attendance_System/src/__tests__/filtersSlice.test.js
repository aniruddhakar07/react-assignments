import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import {
  addStudent,
  clearStudents,
  deleteStudent,
  saveStudentAsync,
  updateStudent,
} from '../store/slices/studentsSlice';
import { setReportFilter } from '../store/slices/filtersSlice';
import { setSimulateApiFailure, setSimulatedLatencyMs } from '../api/attendanceApi';

describe('filtersSlice cross-slice student sync', () => {
  beforeEach(() => {
    setSimulatedLatencyMs(0);
    setSimulateApiFailure(false);
  });

  afterEach(() => {
    setSimulateApiFailure(false);
  });

  it('resets reports.studentId to ALL when the selected student is deleted or all students are cleared', () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({ id: 'BCA-2026-001', name: 'Aarav', department: 'BCA', semester: 4, section: 'A', email: '' })
    );
    store.dispatch(
      addStudent({ id: 'BCA-2026-002', name: 'Diya', department: 'BCA', semester: 4, section: 'A', email: '' })
    );

    store.dispatch(setReportFilter({ studentId: 'BCA-2026-001' }));

    // Deleting a different student keeps the selected filter intact
    store.dispatch(deleteStudent('BCA-2026-002'));
    expect(store.getState().filters.reports.studentId).toBe('BCA-2026-001');

    // Deleting the selected student resets to ALL
    store.dispatch(deleteStudent('bca-2026-001'));
    expect(store.getState().filters.reports.studentId).toBe('ALL');

    // clearStudents also resets to ALL
    store.dispatch(
      addStudent({ id: 'BCA-2026-003', name: 'Meera', department: 'BCA', semester: 4, section: 'A', email: '' })
    );
    store.dispatch(setReportFilter({ studentId: 'BCA-2026-003' }));
    store.dispatch(clearStudents());
    expect(store.getState().filters.reports.studentId).toBe('ALL');
  });

  it('updates reports.studentId when the selected student is renamed via sync updateStudent or saveStudentAsync', async () => {
    const store = createAppStore();
    store.dispatch(
      addStudent({ id: 'BCA-2026-001', name: 'Aarav', department: 'BCA', semester: 4, section: 'A', email: '' })
    );
    store.dispatch(setReportFilter({ studentId: 'BCA-2026-001' }));

    // Sync rename
    store.dispatch(
      updateStudent({
        originalId: 'BCA-2026-001',
        updates: { id: 'BCA-2026-011' },
      })
    );
    expect(store.getState().filters.reports.studentId).toBe('BCA-2026-011');

    // Async edit rename via saveStudentAsync.fulfilled
    const res = await store.dispatch(
      saveStudentAsync({
        mode: 'edit',
        originalId: 'BCA-2026-011',
        student: {
          id: 'BCA-2026-022',
          name: 'Aarav Sharma',
          department: 'BCA',
          semester: 4,
          section: 'A',
          email: '',
        },
      })
    );
    expect(saveStudentAsync.fulfilled.match(res)).toBe(true);
    expect(store.getState().filters.reports.studentId).toBe('BCA-2026-022');
  });
});
