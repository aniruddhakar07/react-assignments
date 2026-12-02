import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { attendanceApi } from '../../api/attendanceApi';

export const fetchStudentsAsync = createAsyncThunk(
  'students/fetchStudentsAsync',
  async (_, { rejectWithValue }) => {
    try {
      return await attendanceApi.fetchStudents();
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch student records.');
    }
  }
);

export const saveStudentAsync = createAsyncThunk(
  'students/saveStudentAsync',
  async ({ mode = 'create', originalId = null, student }, { getState, rejectWithValue }) => {
    try {
      const existingStudents = getState().students.items;
      return await attendanceApi.saveStudent({
        mode,
        originalId,
        student,
        existingStudents,
      });
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to save student record.');
    }
  }
);

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  saving: false,
  error: null,
  lastSavedStudentId: null,
  lastFailedRequest: null, // stores retry metadata when async thunk fails
};

const normalizeStudent = (student, existingCreatedAt = null) => {
  const nowISO = new Date().toISOString();
  const parsedSem = Number(student.semester);
  const cleanSection = String(student.section ?? 'A').trim().toUpperCase();
  return {
    id: String(student.id || '').trim().toUpperCase(),
    name: String(student.name || '').trim(),
    department: String(student.department || '').trim(),
    semester: Number.isFinite(parsedSem) && parsedSem > 0 ? parsedSem : 1,
    section: cleanSection || 'A',
    email: String(student.email || '').trim().toLowerCase(),
    createdAt: existingCreatedAt || student.createdAt || nowISO,
    updatedAt: nowISO,
  };
};

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    addStudent(state, action) {
      const normalized = normalizeStudent(action.payload);
      if (!normalized.id || !normalized.name) {
        state.error = 'Student ID and Name are required.';
        return;
      }
      const exists = state.items.some(
        (s) => s.id.toUpperCase() === normalized.id.toUpperCase()
      );
      if (exists) {
        state.error = `Duplicate Student ID "${normalized.id}" prevented. Each student must have a unique ID.`;
        return;
      }
      state.items.push(normalized);
      state.error = null;
      state.lastSavedStudentId = normalized.id;
    },

    updateStudent(state, action) {
      const { originalId, updates } = action.payload;
      const targetKey = String(originalId || updates?.id || '').trim().toUpperCase();
      const index = state.items.findIndex((s) => s.id.toUpperCase() === targetKey);
      if (index === -1) {
        state.error = `Student "${targetKey}" not found.`;
        return;
      }

      const nextId = String(updates.id ?? state.items[index].id).trim().toUpperCase();
      if (!nextId) {
        state.error = 'Student ID cannot be empty.';
        return;
      }
      const duplicate = state.items.some(
        (s, idx) => idx !== index && s.id.toUpperCase() === nextId
      );
      if (duplicate) {
        state.error = `Cannot rename Student ID to "${nextId}" because another student already uses that ID.`;
        return;
      }

      state.items[index] = normalizeStudent(
        { ...state.items[index], ...updates, id: nextId },
        state.items[index].createdAt
      );
      state.error = null;
      state.lastSavedStudentId = nextId;
    },

    deleteStudent(state, action) {
      const targetId = String(action.payload || '').trim().toUpperCase();
      state.items = state.items.filter((s) => s.id.toUpperCase() !== targetId);
      state.error = null;
    },

    clearStudents(state) {
      state.items = [];
      state.error = null;
      state.lastSavedStudentId = null;
      state.lastFailedRequest = null;
    },

    clearStudentError(state) {
      state.error = null;
      state.lastFailedRequest = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchStudentsAsync
      .addCase(fetchStudentsAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudentsAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
        state.lastFailedRequest = null;
      })
      .addCase(fetchStudentsAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Unable to load students.';
        state.lastFailedRequest = { type: 'fetchStudentsAsync' };
      })

      // saveStudentAsync
      .addCase(saveStudentAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(saveStudentAsync.fulfilled, (state, action) => {
        state.saving = false;
        state.status = 'succeeded';
        const { mode, originalId, student } = action.payload;
        if (mode === 'edit') {
          const idx = state.items.findIndex(
            (s) => s.id.toUpperCase() === String(originalId).toUpperCase()
          );
          if (idx !== -1) {
            state.items[idx] = {
              ...student,
              createdAt: state.items[idx].createdAt || student.createdAt,
            };
          } else {
            state.items.push(student);
          }
        } else {
          state.items.push(student);
        }
        state.lastSavedStudentId = student.id;
        state.error = null;
        state.lastFailedRequest = null;
      })
      .addCase(saveStudentAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error.message || 'Failed to save student.';
        state.lastFailedRequest = {
          type: 'saveStudentAsync',
          payload: action.meta.arg,
        };
      });
  },
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
  clearStudents,
  clearStudentError,
} = studentsSlice.actions;

export default studentsSlice.reducer;
