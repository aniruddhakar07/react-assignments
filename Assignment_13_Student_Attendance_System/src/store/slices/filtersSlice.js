import { createSlice } from '@reduxjs/toolkit';
import { getTodayISO } from '../../data/constants';
import {
  clearStudents,
  deleteStudent,
  saveStudentAsync,
  updateStudent,
} from './studentsSlice';

const initialState = {
  activeTab: 'dashboard', // 'dashboard' | 'attendance' | 'students' | 'reports'
  directory: {
    search: '',
    department: 'ALL',
    semester: 'ALL',
    section: 'ALL',
  },
  rollCall: {
    date: getTodayISO(),
    department: 'ALL',
    semester: '4',
    section: 'A',
    subject: 'React & Modern Frontend Engineering',
  },
  reports: {
    reportView: 'daily', // 'daily' | 'monthly' | 'subject' | 'student'
    studentId: 'ALL',
    subject: 'ALL',
    semester: 'ALL',
    startDate: '',
    endDate: '',
  },
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setActiveTab(state, action) {
      state.activeTab = action.payload;
    },

    setDirectoryFilter(state, action) {
      state.directory = {
        ...state.directory,
        ...action.payload,
      };
    },

    resetDirectoryFilters(state) {
      state.directory = {
        search: '',
        department: 'ALL',
        semester: 'ALL',
        section: 'ALL',
      };
    },

    setRollCallFilter(state, action) {
      state.rollCall = {
        ...state.rollCall,
        ...action.payload,
      };
    },

    setReportFilter(state, action) {
      state.reports = {
        ...state.reports,
        ...action.payload,
      };
    },

    resetReportFilters(state) {
      state.reports = {
        ...state.reports,
        studentId: 'ALL',
        subject: 'ALL',
        semester: 'ALL',
        startDate: '',
        endDate: '',
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteStudent, (state, action) => {
        const targetId = String(action.payload || '').trim().toUpperCase();
        if (
          state.reports.studentId !== 'ALL' &&
          String(state.reports.studentId).trim().toUpperCase() === targetId
        ) {
          state.reports.studentId = 'ALL';
        }
      })
      .addCase(clearStudents, (state) => {
        state.reports.studentId = 'ALL';
      })
      .addCase(updateStudent, (state, action) => {
        const { originalId, updates } = action.payload || {};
        const oldUpper = String(originalId || '').trim().toUpperCase();
        const newUpper = String(updates?.id || '').trim().toUpperCase();
        if (
          oldUpper &&
          newUpper &&
          oldUpper !== newUpper &&
          state.reports.studentId !== 'ALL' &&
          String(state.reports.studentId).trim().toUpperCase() === oldUpper
        ) {
          state.reports.studentId = newUpper;
        }
      })
      .addCase(saveStudentAsync.fulfilled, (state, action) => {
        const { mode, originalId, student } = action.payload || {};
        if (mode !== 'edit' || !originalId || !student?.id) return;
        const oldUpper = String(originalId).trim().toUpperCase();
        const newUpper = String(student.id).trim().toUpperCase();
        if (
          oldUpper &&
          newUpper &&
          oldUpper !== newUpper &&
          state.reports.studentId !== 'ALL' &&
          String(state.reports.studentId).trim().toUpperCase() === oldUpper
        ) {
          state.reports.studentId = newUpper;
        }
      });
  },
});

export const {
  setActiveTab,
  setDirectoryFilter,
  resetDirectoryFilters,
  setRollCallFilter,
  setReportFilter,
  resetReportFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;
