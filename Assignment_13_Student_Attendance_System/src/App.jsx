import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Loader2, Trash2 } from 'lucide-react';
import { DEFAULT_LOW_ATTENDANCE_THRESHOLD } from './data/constants';
import { isHydratedFromStorage } from './store/store';
import {
  clearStudents,
  fetchStudentsAsync,
  saveStudentAsync,
} from './store/slices/studentsSlice';
import {
  clearAttendance,
  setLowAttendanceThreshold,
} from './store/slices/attendanceSlice';
import { resetSubjects } from './store/slices/subjectsSlice';
import {
  resetDirectoryFilters,
  resetReportFilters,
  setActiveTab,
  setReportFilter,
} from './store/slices/filtersSlice';
import {
  selectActiveTab,
  selectHasCustomSubjects,
  selectLowAttendanceThreshold,
  selectTotalRecordsCount,
  selectTotalStudentsCount,
} from './store/selectors';
import { getSimulateApiFailure, setSimulateApiFailure } from './api/attendanceApi';
import { Header } from './components/Header';
import { AsyncStatusBanner } from './components/AsyncStatusBanner';
import { DashboardView } from './components/DashboardView';

const MarkAttendanceView = lazy(() => import('./components/MarkAttendanceView'));
const StudentDirectoryView = lazy(() => import('./components/StudentDirectoryView'));
const ReportsView = lazy(() => import('./components/ReportsView'));
const StudentFormModal = lazy(() => import('./components/StudentFormModal'));
const ActionMonitorDrawer = lazy(() => import('./components/ActionMonitorDrawer'));

const ViewLoadingFallback = () => (
  <div className="glass-card view-loading-card" role="status" aria-live="polite">
    <Loader2 size={22} className="spin text-indigo" />
    <span>Loading view…</span>
  </div>
);

const ResetConfirmModal = ({ onClose, onConfirm }) => {
  const totalStudents = useSelector(selectTotalStudentsCount);
  const totalRecords = useSelector(selectTotalRecordsCount);
  const hasCustomSubjects = useSelector(selectHasCustomSubjects);
  const threshold = useSelector(selectLowAttendanceThreshold);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card modal-card-sm glass-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="chart-icon icon-rose">
              <Trash2 size={18} />
            </span>
            <div>
              <h3>Reset All Attendance Data?</h3>
              <p>Return to Clean-Data Start (0 students, 0 records &amp; defaults)</p>
            </div>
          </div>
        </div>
        <div className="confirm-body">
          <p>
            This clears <strong>{totalStudents}</strong> student(s) and{' '}
            <strong>{totalRecords}</strong> attendance entry(s)
            {hasCustomSubjects ? ', resets custom subjects' : ''}
            {threshold !== DEFAULT_LOW_ATTENDANCE_THRESHOLD
              ? `, restores the ${DEFAULT_LOW_ATTENDANCE_THRESHOLD}% alert threshold`
              : ''}
            , and updates <code className="mono">localStorage</code>.
          </p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            <Trash2 size={15} />
            <span>Reset Everything</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const dispatch = useDispatch();

  // Only minimal root subscriptions so data edits & monitor logs never re-render App
  const activeTab = useSelector(selectActiveTab);
  const studentsStatus = useSelector((state) => state.students.status);

  // Local UI State (Modals, Drawer, API Failure Simulator)
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(() => getSimulateApiFailure());
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Hydrate students via createAsyncThunk on initial boot only if localStorage didn't already hydrate
  const bootCheckedRef = useRef(false);
  useEffect(() => {
    if (bootCheckedRef.current) return;
    bootCheckedRef.current = true;
    if (studentsStatus === 'idle' && !isHydratedFromStorage) {
      dispatch(fetchStudentsAsync());
    }
  }, [dispatch, studentsStatus]);

  // Stabilized Callbacks
  const handleTabChange = useCallback(
    (tabId) => {
      dispatch(setActiveTab(tabId));
    },
    [dispatch]
  );

  const handleOpenAddStudent = useCallback(() => {
    setEditingStudent(null);
    setStudentModalOpen(true);
  }, []);

  const handleOpenEditStudent = useCallback((student) => {
    setEditingStudent(student);
    setStudentModalOpen(true);
  }, []);

  const handleCloseStudentModal = useCallback(() => {
    setStudentModalOpen(false);
  }, []);

  const handleSaveStudent = useCallback(
    async (payload) => {
      const result = await dispatch(saveStudentAsync(payload));
      return saveStudentAsync.fulfilled.match(result);
    },
    [dispatch]
  );

  const handleOpenMonitor = useCallback(() => {
    setMonitorOpen(true);
  }, []);

  const handleCloseMonitor = useCallback(() => {
    setMonitorOpen(false);
  }, []);

  const handleOpenResetModal = useCallback(() => {
    setConfirmResetOpen(true);
  }, []);

  const handleCloseResetModal = useCallback(() => {
    setConfirmResetOpen(false);
  }, []);

  const handleConfirmResetAll = useCallback(() => {
    dispatch(clearStudents());
    dispatch(clearAttendance());
    dispatch(resetSubjects());
    dispatch(setLowAttendanceThreshold(DEFAULT_LOW_ATTENDANCE_THRESHOLD));
    dispatch(resetDirectoryFilters());
    dispatch(resetReportFilters());
    setConfirmResetOpen(false);
  }, [dispatch]);

  const handleToggleSimulateFailure = useCallback(() => {
    setSimulateFailure((prev) => {
      const next = !prev;
      setSimulateApiFailure(next);
      return next;
    });
  }, []);

  const handleDisableSimulateFailure = useCallback(() => {
    setSimulateApiFailure(false);
    setSimulateFailure(false);
  }, []);

  const handleInspectStudentReport = useCallback(
    (studentId) => {
      dispatch(
        setReportFilter({
          studentId,
          subject: 'ALL',
          semester: 'ALL',
          startDate: '',
          endDate: '',
          reportView: 'daily',
        })
      );
      dispatch(setActiveTab('reports'));
    },
    [dispatch]
  );

  const handleJumpToMarkAttendance = useCallback(() => {
    dispatch(setActiveTab('attendance'));
  }, [dispatch]);

  return (
    <div className="app-layout">
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenMonitor={handleOpenMonitor}
        onResetAllData={handleOpenResetModal}
        simulateFailure={simulateFailure}
        onToggleSimulateFailure={handleToggleSimulateFailure}
      />

      <main className="main-container">
        <AsyncStatusBanner
          simulateFailure={simulateFailure}
          onDisableSimulateFailure={handleDisableSimulateFailure}
        />

        {activeTab === 'dashboard' && (
          <DashboardView
            onAddStudent={handleOpenAddStudent}
            onInspectStudentReport={handleInspectStudentReport}
            onJumpToMarkAttendance={handleJumpToMarkAttendance}
          />
        )}

        {activeTab === 'attendance' && (
          <Suspense fallback={<ViewLoadingFallback />}>
            <MarkAttendanceView onAddStudent={handleOpenAddStudent} />
          </Suspense>
        )}

        {activeTab === 'students' && (
          <Suspense fallback={<ViewLoadingFallback />}>
            <StudentDirectoryView
              onAddStudent={handleOpenAddStudent}
              onEditStudent={handleOpenEditStudent}
              onInspectStudentReport={handleInspectStudentReport}
            />
          </Suspense>
        )}

        {activeTab === 'reports' && (
          <Suspense fallback={<ViewLoadingFallback />}>
            <ReportsView onAddStudent={handleOpenAddStudent} />
          </Suspense>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>
            <strong>AttendSync Redux</strong> · Assignment 13 — Student Attendance Management
            System
          </span>
          <span className="mono footer-stack">
            Redux Toolkit · createSlice · createAsyncThunk · createSelector · Custom Middleware
          </span>
        </div>
      </footer>

      {/* Lazy-loaded Add / Edit Student Modal */}
      {studentModalOpen && (
        <Suspense fallback={null}>
          <StudentFormModal
            isOpen={studentModalOpen}
            editingStudent={editingStudent}
            onClose={handleCloseStudentModal}
            onSubmit={handleSaveStudent}
          />
        </Suspense>
      )}

      {/* Lazy-loaded Interactive Redux Action Monitor Drawer (subscribes only when open) */}
      {monitorOpen && (
        <Suspense fallback={null}>
          <ActionMonitorDrawer onClose={handleCloseMonitor} />
        </Suspense>
      )}

      {/* Reset All Data Confirmation Modal */}
      {confirmResetOpen && (
        <ResetConfirmModal
          onClose={handleCloseResetModal}
          onConfirm={handleConfirmResetAll}
        />
      )}
    </div>
  );
}
