import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { attendanceApi } from '../../api/attendanceApi';
import {
  DEFAULT_LOW_ATTENDANCE_THRESHOLD,
  MAX_THRESHOLD,
  MIN_THRESHOLD,
  VALID_STATUS_CODES,
  makeAttendanceKey,
} from '../../data/constants';
import { deleteStudent, saveStudentAsync, updateStudent } from './studentsSlice';

export const saveAttendanceBatchAsync = createAsyncThunk(
  'attendance/saveAttendanceBatchAsync',
  async (
    { date, subject, semester, section, department = '', entries = [], allowUpdate = false },
    { getState, rejectWithValue }
  ) => {
    try {
      const existingRecords = getState().attendance.records;
      return await attendanceApi.saveAttendanceBatch({
        date,
        subject,
        semester,
        section,
        department,
        entries,
        existingRecords,
        allowUpdate,
      });
    } catch (error) {
      return rejectWithValue({
        message: error.message || 'Failed to save attendance session.',
        code: error.code || 'API_ERROR',
        duplicateStudentIds: error.duplicateStudentIds || [],
      });
    }
  }
);

const initialState = {
  records: {}, // normalized map keyed by `${studentId}::${subject}::${date}`
  lowAttendanceThreshold: DEFAULT_LOW_ATTENDANCE_THRESHOLD,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  duplicateWarning: null,
  lastSavedMeta: null,
  lastFailedBatch: null,
};

const rekeyStudentAttendance = (records, oldId, newId, updates = {}) => {
  const oldUpper = String(oldId || '').trim().toUpperCase();
  const newUpper = String(newId || '').trim().toUpperCase();
  if (!oldUpper || !newUpper) return;

  // Abort if renaming into a studentId that already owns attendance records
  // (prevents a rejected sync updateStudent ID collision from overwriting another student)
  if (newUpper !== oldUpper) {
    const targetHasRecords = Object.values(records).some(
      (rec) => String(rec.studentId || '').trim().toUpperCase() === newUpper
    );
    if (targetHasRecords) return;
  }

  const entriesToProcess = Object.entries(records).filter(
    ([, rec]) => String(rec.studentId || '').trim().toUpperCase() === oldUpper
  );
  if (entriesToProcess.length === 0) return;

  const parsedSem = Number(updates.semester);
  const nextSemester =
    updates.semester !== undefined &&
    updates.semester !== null &&
    Number.isFinite(parsedSem) &&
    parsedSem > 0
      ? parsedSem
      : undefined;
  const cleanSection =
    updates.section !== undefined && updates.section !== null
      ? String(updates.section).trim().toUpperCase()
      : '';
  const cleanDepartment =
    updates.department !== undefined && updates.department !== null
      ? String(updates.department).trim()
      : '';

  for (const [oldKey, rec] of entriesToProcess) {
    const nextKey = makeAttendanceKey(newUpper, rec.subject, rec.date);
    if (nextKey !== oldKey) {
      delete records[oldKey];
    }
    records[nextKey] = {
      ...rec,
      key: nextKey,
      studentId: newUpper,
      semester: nextSemester ?? rec.semester,
      section: cleanSection || rec.section,
      department: cleanDepartment || rec.department,
    };
  }
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    markAttendance(state, action) {
      const {
        studentId,
        subject,
        date,
        status,
        semester = 1,
        section = 'A',
        department = '',
        note = '',
        allowUpdate = false,
      } = action.payload;

      const normalizedId = String(studentId || '').trim().toUpperCase();
      const cleanSubject = String(subject || '').trim();
      const cleanDate = String(date || '').trim();
      const cleanStatus = String(status || '').trim().toUpperCase();

      if (!normalizedId || !cleanSubject || !cleanDate || !VALID_STATUS_CODES.has(cleanStatus)) {
        state.error = 'Invalid attendance payload. Provide studentId, subject, date, and valid status (P, A, L, PL, E).';
        return;
      }

      const key = makeAttendanceKey(normalizedId, cleanSubject, cleanDate);
      const existing = state.records[key];

      // Strict Duplicate Prevention unless explicitly updating
      if (existing && !allowUpdate) {
        const msg = `Duplicate entry prevented: Attendance for ${normalizedId} in "${cleanSubject}" on ${cleanDate} is already recorded as ${existing.status}. Use Update Mode to modify it.`;
        state.duplicateWarning = {
          key,
          studentId: normalizedId,
          subject: cleanSubject,
          date: cleanDate,
          existingStatus: existing.status,
          message: msg,
        };
        state.error = msg;
        return;
      }

      const nowISO = new Date().toISOString();
      state.records[key] = {
        key,
        studentId: normalizedId,
        subject: cleanSubject,
        date: cleanDate,
        status: cleanStatus,
        semester: Number(semester) || existing?.semester || 1,
        section: String(section || existing?.section || 'A').trim().toUpperCase(),
        department: String(department || existing?.department || '').trim(),
        note: String(note || '').trim(),
        markedAt: existing?.markedAt || nowISO,
        updatedAt: nowISO,
      };
      state.error = null;
      state.duplicateWarning = null;
    },

    updateAttendanceRecord(state, action) {
      const { studentId, subject, date, status, note } = action.payload;
      const cleanStatus = String(status || '').trim().toUpperCase();
      if (!VALID_STATUS_CODES.has(cleanStatus)) {
        state.error = `Unsupported attendance status "${status}".`;
        return;
      }

      const key = makeAttendanceKey(studentId, subject, date);
      const existing = state.records[key];
      if (!existing) {
        state.error = `No existing attendance record found for key "${key}".`;
        return;
      }

      state.records[key] = {
        ...existing,
        status: cleanStatus,
        note: note !== undefined ? String(note).trim() : existing.note,
        updatedAt: new Date().toISOString(),
      };
      state.error = null;
      state.duplicateWarning = null;
    },

    deleteAttendanceRecord(state, action) {
      const key = action.payload;
      if (state.records[key]) {
        delete state.records[key];
      }
      state.error = null;
      state.duplicateWarning = null;
    },

    setLowAttendanceThreshold(state, action) {
      const parsed = Number(action.payload);
      if (Number.isNaN(parsed)) return;
      state.lowAttendanceThreshold = Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, Math.round(parsed)));
    },

    clearAttendance(state) {
      state.records = {};
      state.error = null;
      state.duplicateWarning = null;
      state.lastSavedMeta = null;
      state.lastFailedBatch = null;
    },

    clearAttendanceFeedback(state) {
      state.error = null;
      state.duplicateWarning = null;
      state.lastSavedMeta = null;
      state.lastFailedBatch = null;
      if (state.status === 'failed') {
        state.status = 'idle';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Async Batch Roll-Call Persistence
      .addCase(saveAttendanceBatchAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.duplicateWarning = null;
      })
      .addCase(saveAttendanceBatchAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const { records, meta } = action.payload;
        for (const rec of records) {
          state.records[rec.key] = rec;
        }
        state.lastSavedMeta = meta;
        state.error = null;
        state.duplicateWarning = null;
        state.lastFailedBatch = null;
      })
      .addCase(saveAttendanceBatchAsync.rejected, (state, action) => {
        state.status = 'failed';
        const payload = action.payload;
        const message =
          (typeof payload === 'string' ? payload : payload?.message) ||
          action.error.message ||
          'Failed to save attendance.';
        state.error = message;

        if (payload && typeof payload === 'object' && payload.code === 'DUPLICATE_ENTRIES') {
          state.duplicateWarning = {
            code: payload.code,
            duplicateStudentIds: payload.duplicateStudentIds || [],
            message,
          };
          state.lastFailedBatch = null;
        } else {
          state.lastFailedBatch = action.meta.arg;
        }
      })

      // Cross-slice integrity: cascade delete when a student is removed
      .addCase(deleteStudent, (state, action) => {
        const targetId = String(action.payload || '').trim().toUpperCase();
        for (const [key, rec] of Object.entries(state.records)) {
          if (String(rec.studentId).toUpperCase() === targetId) {
            delete state.records[key];
          }
        }
      })

      // Cross-slice integrity: migrate keys/metadata if a student's ID or class changes
      .addCase(updateStudent, (state, action) => {
        const { originalId, updates } = action.payload || {};
        if (originalId && updates) {
          const nextId = updates.id !== undefined ? updates.id : originalId;
          rekeyStudentAttendance(state.records, originalId, nextId, updates);
        }
      })
      .addCase(saveStudentAsync.fulfilled, (state, action) => {
        const { mode, originalId, student } = action.payload || {};
        if (mode === 'edit' && originalId && student) {
          rekeyStudentAttendance(state.records, originalId, student.id, student);
        }
      });
  },
});

export const {
  markAttendance,
  updateAttendanceRecord,
  deleteAttendanceRecord,
  setLowAttendanceThreshold,
  clearAttendance,
  clearAttendanceFeedback,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
