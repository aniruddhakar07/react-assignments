import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  FileBarChart2,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../data/constants';
import { deleteStudent } from '../store/slices/studentsSlice';
import { resetDirectoryFilters, setDirectoryFilter } from '../store/slices/filtersSlice';
import {
  selectDirectoryFilters,
  selectFilteredStudents,
  selectLowAttendanceThreshold,
  selectStudentAttendanceSummaries,
  selectTotalStudentsCount,
} from '../store/selectors';
import { EmptyStateCard } from './EmptyStateCard';

export const StudentDirectoryView = ({
  onAddStudent,
  onEditStudent,
  onInspectStudentReport,
}) => {
  const dispatch = useDispatch();
  const totalStudents = useSelector(selectTotalStudentsCount);
  const filteredStudents = useSelector(selectFilteredStudents);
  const studentSummaries = useSelector(selectStudentAttendanceSummaries);
  const directoryFilters = useSelector(selectDirectoryFilters);
  const threshold = useSelector(selectLowAttendanceThreshold);

  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    if (!confirmDelete) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setConfirmDelete(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDelete]);

  const summaryById = useMemo(() => {
    const map = {};
    for (const s of studentSummaries) {
      map[s.studentId.toUpperCase()] = s;
    }
    return map;
  }, [studentSummaries]);

  const hasActiveFilters =
    directoryFilters.search.trim() !== '' ||
    directoryFilters.department !== 'ALL' ||
    directoryFilters.semester !== 'ALL' ||
    directoryFilters.section !== 'ALL';

  if (totalStudents === 0) {
    return (
      <section className="view-section">
        <EmptyStateCard
          title="Student Directory is Empty"
          description="Add your own students with Student ID, Name, Department, Semester, Section, and Email to manage your class roster."
          onAddStudent={onAddStudent}
        />
      </section>
    );
  }

  return (
    <section className="view-section">
      {/* Directory Controls */}
      <div className="glass-card directory-toolbar">
        <div className="section-header-row">
          <div>
            <h2>Student Directory</h2>
            <p>
              Showing <strong className="mono">{filteredStudents.length}</strong> of{' '}
              <strong className="mono">{totalStudents}</strong> registered student(s). Search by
              ID or Name and filter by Department, Semester, or Section.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={onAddStudent}>
            <UserPlus size={16} />
            <span>Add Student</span>
          </button>
        </div>

        <div className="filter-grid-5">
          <div className="field-group field-search">
            <label htmlFor="dir-search">Search Student (ID or Name)</label>
            <div className="input-with-icon">
              <Search size={15} className="input-icon" />
              <input
                id="dir-search"
                type="text"
                className="form-control"
                placeholder="e.g. BCA-2026-001 or Aarav..."
                value={directoryFilters.search}
                onChange={(e) => dispatch(setDirectoryFilter({ search: e.target.value }))}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="dir-dept">Department</label>
            <select
              id="dir-dept"
              className="form-control"
              value={directoryFilters.department}
              onChange={(e) => dispatch(setDirectoryFilter({ department: e.target.value }))}
            >
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="dir-sem">Semester</label>
            <select
              id="dir-sem"
              className="form-control"
              value={directoryFilters.semester}
              onChange={(e) => dispatch(setDirectoryFilter({ semester: e.target.value }))}
            >
              <option value="ALL">All Semesters</option>
              {SEMESTERS.map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="dir-sec">Section</label>
            <select
              id="dir-sec"
              className="form-control"
              value={directoryFilters.section}
              onChange={(e) => dispatch(setDirectoryFilter({ section: e.target.value }))}
            >
              <option value="ALL">All Sections</option>
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group field-reset-align">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => dispatch(resetDirectoryFilters())}
              disabled={!hasActiveFilters}
            >
              <RotateCcw size={15} />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="glass-card table-card">
        {filteredStudents.length === 0 ? (
          <div className="empty-table-state">
            <p>No students match your current search or filter criteria.</p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => dispatch(resetDirectoryFilters())}
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name &amp; Email</th>
                  <th>Department</th>
                  <th>Sem / Sec</th>
                  <th>Attendance %</th>
                  <th>Breakdown (P/A/L/PL/E)</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const stats = summaryById[student.id.toUpperCase()];
                  const hasRec = stats?.hasRecords;
                  const pct = stats?.attendancePercentage ?? 0;
                  const isAlert = stats?.isBelowThreshold;

                  return (
                    <tr key={student.id}>
                      <td>
                        <span className="id-chip mono">{student.id}</span>
                      </td>
                      <td>
                        <div className="student-name">{student.name}</div>
                        <div className="student-email">{student.email || 'No email'}</div>
                      </td>
                      <td>{student.department}</td>
                      <td>
                        <span className="class-chip mono">
                          Sem {student.semester} · Sec {student.section}
                        </span>
                      </td>
                      <td>
                        {hasRec ? (
                          <div className="pct-cell">
                            <div className="pct-header-row">
                              <span
                                className={`pct-badge mono ${
                                  isAlert ? 'pct-alert' : 'pct-healthy'
                                }`}
                              >
                                {isAlert && <AlertTriangle size={12} />}
                                {pct}%
                              </span>
                              <span className="pct-fraction mono">
                                {stats.attended}/{stats.totalClasses}
                              </span>
                            </div>
                            <div className="progress-track progress-sm">
                              <div
                                className={`progress-fill ${
                                  isAlert ? 'progress-rose' : 'progress-emerald'
                                }`}
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="unmarked-tag mono">No classes yet</span>
                        )}
                      </td>
                      <td>
                        {hasRec ? (
                          <div className="mini-counts mono">
                            <span className="text-emerald">P:{stats.present}</span>
                            <span className="text-rose">A:{stats.absent}</span>
                            <span className="text-amber">L:{stats.late}</span>
                            <span className="text-violet">PL:{stats.internship}</span>
                            <span className="text-cyan">E:{stats.engagement}</span>
                          </div>
                        ) : (
                          <span className="text-muted mono">—</span>
                        )}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            title="View attendance report for this student"
                            onClick={() => onInspectStudentReport(student.id)}
                          >
                            <FileBarChart2 size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit student"
                            onClick={() => onEditStudent(student)}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            title="Delete student"
                            onClick={() => setConfirmDelete(student)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="modal-card modal-card-sm glass-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="chart-icon icon-rose">
                  <Trash2 size={18} />
                </span>
                <div>
                  <h3>Delete Student Record?</h3>
                  <p>This action also removes linked attendance records cleanly.</p>
                </div>
              </div>
            </div>
            <div className="confirm-body">
              <p>
                Are you sure you want to delete <strong>{confirmDelete.name}</strong> (
                <span className="mono">{confirmDelete.id}</span>)?
              </p>
              <p className="confirm-hint">
                Redux <code className="mono">attendanceSlice.extraReducers</code> will
                automatically remove all attendance entries for this student so KPIs stay consistent
                (alert threshold: {threshold}%).
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  dispatch(deleteStudent(confirmDelete.id));
                  setConfirmDelete(null);
                }}
              >
                <Trash2 size={15} />
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default StudentDirectoryView;
