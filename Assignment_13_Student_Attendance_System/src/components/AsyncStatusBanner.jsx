import React, { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertOctagon,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldAlert,
  WifiOff,
  X,
} from 'lucide-react';
import {
  clearStudentError,
  fetchStudentsAsync,
  saveStudentAsync,
} from '../store/slices/studentsSlice';
import {
  clearAttendanceFeedback,
  saveAttendanceBatchAsync,
} from '../store/slices/attendanceSlice';

export const AsyncStatusBanner = React.memo(function AsyncStatusBanner({
  simulateFailure,
  onDisableSimulateFailure,
}) {
  const dispatch = useDispatch();

  const studentsLoading = useSelector((state) => state.students.status === 'loading');
  const studentsSaving = useSelector((state) => state.students.saving);
  const attendanceLoading = useSelector((state) => state.attendance.status === 'loading');
  const studentError = useSelector((state) => state.students.error);
  const attendanceError = useSelector((state) => state.attendance.error);
  const duplicateWarning = useSelector((state) => state.attendance.duplicateWarning);
  const lastSavedMeta = useSelector((state) => state.attendance.lastSavedMeta);
  const lastFailedStudentRequest = useSelector((state) => state.students.lastFailedRequest);
  const lastFailedBatch = useSelector((state) => state.attendance.lastFailedBatch);

  const handleRetryStudent = useCallback(() => {
    if (!lastFailedStudentRequest) return;
    if (lastFailedStudentRequest.type === 'fetchStudentsAsync') {
      dispatch(fetchStudentsAsync());
    } else if (
      lastFailedStudentRequest.type === 'saveStudentAsync' &&
      lastFailedStudentRequest.payload
    ) {
      dispatch(saveStudentAsync(lastFailedStudentRequest.payload));
    }
  }, [dispatch, lastFailedStudentRequest]);

  const handleRetryAttendance = useCallback(() => {
    if (lastFailedBatch) {
      dispatch(saveAttendanceBatchAsync(lastFailedBatch));
    }
  }, [dispatch, lastFailedBatch]);

  const isBusy = studentsLoading || studentsSaving || attendanceLoading;
  const hasAnyBanner =
    simulateFailure || isBusy || studentError || attendanceError || (lastSavedMeta && !attendanceError);

  if (!hasAnyBanner) return null;

  return (
    <div className="status-banners-stack">
      {simulateFailure && (
        <div className="status-banner banner-warning">
          <div className="banner-left">
            <WifiOff size={17} />
            <div>
              <strong>Simulate API Failure Mode is ON</strong> — Async thunks (
              <code className="mono">saveStudentAsync</code>,{' '}
              <code className="mono">saveAttendanceBatchAsync</code>) will reject so you can verify{' '}
              <code className="mono">extraReducers</code> error handling.
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onDisableSimulateFailure}
          >
            Turn Off
          </button>
        </div>
      )}

      {isBusy && (
        <div className="status-banner banner-loading" role="status" aria-live="polite">
          <div className="banner-left">
            <Loader2 size={17} className="spin" />
            <span>
              {attendanceLoading
                ? 'Dispatching saveAttendanceBatchAsync — persisting roll call to Redux store…'
                : studentsSaving
                  ? 'Dispatching saveStudentAsync — validating & saving student record…'
                  : 'Dispatching fetchStudentsAsync — synchronizing student records…'}
            </span>
          </div>
        </div>
      )}

      {studentError && (
        <div className="status-banner banner-error" role="alert">
          <div className="banner-left">
            <AlertOctagon size={18} />
            <div>
              <strong>Student Operation Failed:</strong> {studentError}
            </div>
          </div>
          <div className="banner-actions">
            {Boolean(lastFailedStudentRequest) && (
              <button
                type="button"
                className="btn btn-sm btn-danger-outline"
                onClick={handleRetryStudent}
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={() => dispatch(clearStudentError())}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {attendanceError && (
        <div
          className={`status-banner ${duplicateWarning ? 'banner-warning' : 'banner-error'}`}
          role="alert"
        >
          <div className="banner-left">
            {duplicateWarning ? <ShieldAlert size={18} /> : <AlertOctagon size={18} />}
            <div>
              <strong>
                {duplicateWarning ? 'Duplicate Attendance Blocked:' : 'Attendance Save Failed:'}
              </strong>{' '}
              {attendanceError}
            </div>
          </div>
          <div className="banner-actions">
            {Boolean(lastFailedBatch) && !duplicateWarning && (
              <button
                type="button"
                className="btn btn-sm btn-danger-outline"
                onClick={handleRetryAttendance}
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={() => dispatch(clearAttendanceFeedback())}
              aria-label="Dismiss alert"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {lastSavedMeta && !attendanceError && (
        <div className="status-banner banner-success" role="status">
          <div className="banner-left">
            <CheckCircle2 size={18} />
            <div>
              <strong>Attendance Saved:</strong> {lastSavedMeta.count} student record(s) for{' '}
              <strong>{lastSavedMeta.subject}</strong> on{' '}
              <span className="mono">{lastSavedMeta.date}</span>
              {lastSavedMeta.updatedCount > 0
                ? ` (${lastSavedMeta.createdCount} new, ${lastSavedMeta.updatedCount} updated)`
                : ` (${lastSavedMeta.createdCount} new)`}
              .
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => dispatch(clearAttendanceFeedback())}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
});
