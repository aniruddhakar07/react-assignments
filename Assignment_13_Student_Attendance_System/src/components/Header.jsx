import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Activity,
  AlertTriangle,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  MoreVertical,
  RefreshCw,
  Trash2,
  Users,
  WifiOff,
} from 'lucide-react';
import { fetchStudentsAsync } from '../store/slices/studentsSlice';
import {
  selectCanResetWorkspace,
  selectLowAttendanceCount,
  selectTotalStudentsCount,
} from '../store/selectors';
import {
  getActionCount,
  subscribeActionMonitorEvents,
} from '../store/middleware/actionMonitorMiddleware';

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'attendance', label: 'Mark Attendance', icon: ClipboardCheck },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'reports', label: 'Reports & CSV', icon: FileSpreadsheet },
];

/**
 * Self-contained monitor pill subscribing only to action count via useSyncExternalStore,
 * so Redux dispatches never re-render App, Header, or active views.
 */
const ActionMonitorTrigger = React.memo(function ActionMonitorTrigger({ onOpenMonitor }) {
  const actionCount = useSyncExternalStore(
    subscribeActionMonitorEvents,
    getActionCount,
    getActionCount
  );

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm monitor-trigger"
      onClick={onOpenMonitor}
      title="Inspect live Redux Toolkit actions & execution timing"
    >
      <Activity size={16} />
      <span className="hide-sm">Redux Monitor</span>
      <span className="monitor-count mono">{actionCount}</span>
    </button>
  );
});

export const Header = React.memo(function Header({
  activeTab,
  onTabChange,
  onOpenMonitor,
  onResetAllData,
  simulateFailure,
  onToggleSimulateFailure,
}) {
  const dispatch = useDispatch();
  const totalStudents = useSelector(selectTotalStudentsCount);
  const lowAttendanceCount = useSelector(selectLowAttendanceCount);
  const canResetWorkspace = useSelector(selectCanResetWorkspace);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div
          className="brand-block"
          role="button"
          tabIndex={0}
          onClick={() => onTabChange('dashboard')}
          onKeyDown={(e) => e.key === 'Enter' && onTabChange('dashboard')}
        >
          <div className="brand-logo">
            <GraduationCap size={22} />
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <h1>AttendSync</h1>
              <span className="brand-badge mono">Redux Toolkit</span>
            </div>
            <p className="brand-subtitle">Student Attendance Management System</p>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary sections">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${isActive ? 'active' : ''}`}
                onClick={() => onTabChange(tab.id)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
                {tab.id === 'students' && (
                  <span className="tab-count mono">{totalStudents}</span>
                )}
                {tab.id === 'dashboard' && lowAttendanceCount > 0 && (
                  <span
                    className="tab-count tab-count-alert mono"
                    title={`${lowAttendanceCount} student(s) below threshold`}
                  >
                    <AlertTriangle size={11} />
                    {lowAttendanceCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <ActionMonitorTrigger onOpenMonitor={onOpenMonitor} />

          <div className="utility-menu-wrap">
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${simulateFailure ? 'btn-danger-outline' : ''}`}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Open workspace utilities"
            >
              <MoreVertical size={16} />
              <span className="hide-sm">Utilities</span>
              {simulateFailure && <span className="dot-pulse-rose" />}
            </button>

            {menuOpen && (
              <>
                <div
                  className="dropdown-backdrop"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="utility-dropdown glass-card">
                  <div className="utility-dropdown-header mono">
                    Redux Toolkit Controls
                  </div>

                  <button
                    type="button"
                    className="utility-item"
                    onClick={() => {
                      setMenuOpen(false);
                      dispatch(fetchStudentsAsync());
                    }}
                  >
                    <RefreshCw size={15} className="text-indigo" />
                    <div>
                      <strong>Sync / Refresh Students</strong>
                      <span>Dispatch fetchStudentsAsync from localStorage</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`utility-item ${simulateFailure ? 'utility-item-active-danger' : ''}`}
                    onClick={() => {
                      onToggleSimulateFailure();
                    }}
                  >
                    <WifiOff size={15} className={simulateFailure ? 'text-rose' : 'text-amber'} />
                    <div>
                      <strong>
                        Simulate API Failure: {simulateFailure ? 'ON' : 'OFF'}
                      </strong>
                      <span>
                        Test createAsyncThunk rejected state &amp; Retry banner
                      </span>
                    </div>
                  </button>

                  {canResetWorkspace && (
                    <button
                      type="button"
                      className="utility-item utility-item-danger"
                      onClick={() => {
                        setMenuOpen(false);
                        onResetAllData();
                      }}
                    >
                      <Trash2 size={15} />
                      <div>
                        <strong>Reset All Data</strong>
                        <span>Clear students, attendance, custom subjects &amp; threshold</span>
                      </div>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
});
