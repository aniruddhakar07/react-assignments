import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_SUBJECTS } from '../../data/constants';

const initialState = {
  items: DEFAULT_SUBJECTS,
  error: null,
};

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState,
  reducers: {
    addSubject(state, action) {
      const { code, name, department, semester } = action.payload;
      const cleanName = String(name || '').trim();
      const cleanDept = String(department || '').trim();
      const cleanSem = Number(semester);
      const cleanCode =
        String(code || '').trim().toUpperCase() ||
        `${cleanDept.slice(0, 3).toUpperCase()}-${cleanSem}0${state.items.length + 1}`;

      if (!cleanName || !cleanDept || !cleanSem) {
        state.error = 'Subject Name, Department, and Semester are required.';
        return;
      }

      const duplicate = state.items.some(
        (sub) =>
          sub.name.toLowerCase() === cleanName.toLowerCase() &&
          sub.department === cleanDept &&
          Number(sub.semester) === cleanSem
      );

      if (duplicate) {
        state.error = `Subject "${cleanName}" already exists for ${cleanDept} (Semester ${cleanSem}).`;
        return;
      }

      state.items.push({
        code: cleanCode,
        name: cleanName,
        department: cleanDept,
        semester: cleanSem,
        isCustom: true,
      });
      state.error = null;
    },

    removeSubject(state, action) {
      const { code, name } = action.payload;
      state.items = state.items.filter(
        (sub) => !(sub.code === code && sub.name === name && sub.isCustom)
      );
      state.error = null;
    },

    resetSubjects(state) {
      state.items = DEFAULT_SUBJECTS;
      state.error = null;
    },

    clearSubjectError(state) {
      state.error = null;
    },
  },
});

export const { addSubject, removeSubject, resetSubjects, clearSubjectError } =
  subjectsSlice.actions;

export default subjectsSlice.reducer;
