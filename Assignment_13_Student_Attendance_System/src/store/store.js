import { configureStore } from '@reduxjs/toolkit';
import studentsReducer from './slices/studentsSlice';
import attendanceReducer from './slices/attendanceSlice';
import subjectsReducer from './slices/subjectsSlice';
import filtersReducer from './slices/filtersSlice';
import { actionMonitorMiddleware } from './middleware/actionMonitorMiddleware';
import { loadPersistedState, persistenceMiddleware } from './middleware/persistenceMiddleware';

export const createAppStore = (preloadedState = undefined) =>
  configureStore({
    reducer: {
      students: studentsReducer,
      attendance: attendanceReducer,
      subjects: subjectsReducer,
      filters: filtersReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: true,
      }).concat(persistenceMiddleware, actionMonitorMiddleware),
  });

const preloadedState = loadPersistedState();

export const isHydratedFromStorage = Boolean(preloadedState);

export const store = createAppStore(preloadedState);
