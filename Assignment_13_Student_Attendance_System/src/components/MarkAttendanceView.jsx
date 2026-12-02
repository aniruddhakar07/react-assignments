import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  BookPlus,
  Calendar,
  CheckCheck,
  ClipboardCheck,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Unlock,
  X,
} from 'lucide-react';
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_ORDER,
  DEPARTMENTS,
  SECTIONS,
  SEMESTERS,
} from '../data/constants';
import { saveAttendanceBatchAsync } from '../store/slices/attendanceSlice';
import { addSubject, clearSubjectError } from '../store/slices/subjectsSlice';
import { setRollCallFilter } from '../store/slices/filtersSlice';
import {
  selectAvailableRollCallSubjects,
  selectClassRollCallRoster,
  selectLowAttendanceThreshold,
  selectRollCallFilters,
  selectSubjectsError,
  selectSubjectsList,
  selectTotalStudentsCount,
} from '../store/selectors';
import { AttendanceFormulaLegend, StatusBadge } from './StatusBadge';
import { EmptyStateCard } from './EmptyStateCard';

const RollCallRow = React.memo(function RollCallRow({
  student,
  existingRecord,
  activeStatus,
  note,
  onSetStatus,
  onSetNote,
}) {
  const initials = useMemo(
    () =>
      student.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    [student.name]
  );

  return (
    <tr className={existingRecord ? 'row-has-saved' : ''}>
      <td>
        <div className="student-cell">
          <div className="student-avatar">{initials}</div>
          <div>
            <div className="student-name">{student.name}</div>
            <div className="student-id mono">{student.id}</div>
          </div>
        </div>
      </td>
      <td>
        <span className="class-chip">
          {student.department} · Sem {student.semester}-{student.section}
        </span>
      </td>
      <td>
        {existingRecord ? (
          <div className="saved-status-cell">
            <StatusBadge status={existingRecord.status} size="sm" />
            <span className="saved-tag mono">Recorded</span>
          </div>
        ) : (
          <span className="unmarked-tag mono">Not marked</span>
        )}
      </td>
      <td>
        <div
          className="segmented-status-group"
          role="radiogroup"
          aria-label={`Attendance status for ${student.name}`}
        >
          {ATTENDANCE_STATUS_ORDER.map((code) => {
            const meta = ATTENDANCE_STATUSES[code];
            const selected = activeStatus === code;
            return (
              <button
                key={code}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`seg-btn seg-${code.toLowerCase()} ${selected ? 'seg-active' : ''}`}
                title={`${code} — ${meta.label}`}
                onClick={() => onSetStatus(student.id, code)}
              >
                <span className="mono">{code}</span>
              </button>
            );
          })}
        </div>
      </td>
      <td>
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder={
            activeStatus === 'PL'
              ? 'Internship company...'
              : activeStatus === 'E'
                ? 'Official event...'
                : 'Optional note...'
          }
          value={note}
          onChange={(e) => onSetNote(student.id, e.target.value)}
        />
      </td>
    </tr>
  );
});

export const MarkAttendanceView = ({ onAddStudent }) => {
  const dispatch = useDispatch();
  const totalStudents = useSelector(selectTotalStudentsCount);
  const rollCallFilters = useSelector(selectRollCallFilters);
  const availableSubjects = useSelector(selectAvailableRollCallSubjects);
  const allSubjects = useSelector(selectSubjectsList);
  const subjectError = useSelector(selectSubjectsError);
  const rosterData = useSelector(selectClassRollCallRoster);
  const threshold = useSelector(selectLowAttendanceThreshold);
  const isSaving = useSelector((state) => state.attendance.status === 'loading');
  const duplicateWarning = useSelector((state) => state.attendance.duplicateWarning);
  const lastSavedAt = useSelector((state) => state.attendance.lastSavedMeta?.savedAt ?? null);

  const [draftStatuses, setDraftStatuses] = useState({});
  const [draftNotes, setDraftNotes] = useState({});
  const [allowUpdateMode, setAllowUpdateMode] = useState(false);

  // Inline custom subject adder state
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubDept, setNewSubDept] = useState(
    rollCallFilters.department !== 'ALL' ? rollCallFilters.department : DEPARTMENTS[0]
  );
  const [newSubSem, setNewSubSem] = useState(
    rollCallFilters.semester !== 'ALL' ? Number(rollCallFilters.semester) : 4
  );

  // Keep inline subject form defaults synced with Roll Call filters
  useEffect(() => {
    if (rollCallFilters.department !== 'ALL') {
      setNewSubDept(rollCallFilters.department);
    }
  }, [rollCallFilters.department]);

  useEffect(() => {
    if (rollCallFilters.semester !== 'ALL') {
      setNewSubSem(Number(rollCallFilters.semester));
    }
  }, [rollCallFilters.semester]);

  // Keep selected subject synchronized if availableSubjects changes and current is not in list
  useEffect(() => {
    if (availableSubjects.length > 0) {
      const exists = availableSubjects.some((s) => s.name === rollCallFilters.subject);
      if (!exists) {
        dispatch(setRollCallFilter({ subject: availableSubjects[0].name }));
      }
    }
  }, [availableSubjects, rollCallFilters.subject, dispatch]);

  // Synchronize local draft statuses when session key, roster IDs, or last saved timestamp change
  const rosterIdsKey = useMemo(
    () => rosterData.roster.map((row) => row.student.id).join(','),
    [rosterData.roster]
  );

  const sessionSignature = `${rollCallFilters.date}::${rollCallFilters.subject}::${rollCallFilters.department}::${rollCallFilters.semester}::${rollCallFilters.section}::${rosterData.existingCount}::${rosterIdsKey}::${lastSavedAt || ''}`;

  useEffect(() => {
    const nextStatuses = {};
    const nextNotes = {};
    for (const row of rosterData.roster) {
      if (row.existingRecord) {
        nextStatuses[row.student.id] = row.existingRecord.status;
        nextNotes[row.student.id] = row.existingRecord.note || '';
      } else {
        nextStatuses[row.student.id] = 'P';
        nextNotes[row.student.id] = '';
      }
    }
    setDraftStatuses(nextStatuses);
    setDraftNotes(nextNotes);
    // Reset to strict duplicate-prevention lock whenever switching sessions or after saving an update
    setAllowUpdateMode(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionSignature]);

  const draftCounts = useMemo(() => {
    const counts = { P: 0, A: 0, L: 0, PL: 0, E: 0 };
    for (const row of rosterData.roster) {
      const st = draftStatuses[row.student.id] || 'P';
      if (counts[st] !== undefined) counts[st] += 1;
    }
    return counts;
  }, [rosterData.roster, draftStatuses]);

  const handleSetStatus = useCallback((studentId, status) => {
    setDraftStatuses((prev) => (prev[studentId] === status ? prev : { ...prev, [studentId]: status }));
  }, []);

  const handleSetNote = useCallback((studentId, note) => {
    setDraftNotes((prev) => ({ ...prev, [studentId]: note }));
  }, []);

  const handleMarkAllPresent = () => {
    const updated = {};
    for (const row of rosterData.roster) {
      updated[row.student.id] = 'P';
    }
    setDraftStatuses(updated);
  };

  const handleResetToSaved = () => {
    const nextStatuses = {};
    const nextNotes = {};
    for (const row of rosterData.roster) {
      nextStatuses[row.student.id] = row.existingRecord ? row.existingRecord.status : 'P';
      nextNotes[row.student.id] = row.existingRecord ? row.existingRecord.note || '' : '';
    }
    setDraftStatuses(nextStatuses);
    setDraftNotes(nextNotes);
  };

  const handleSubmitSession = (e) => {
    e.preventDefault();
    if (rosterData.roster.length === 0) return;

    const entries = rosterData.roster.map((row) => ({
      studentId: row.student.id,
      status: draftStatuses[row.student.id] || 'P',
      semester: row.student.semester,
      section: row.student.section,
      department: row.student.department,
      note: draftNotes[row.student.id] || '',
    }));

    dispatch(
      saveAttendanceBatchAsync({
        date: rollCallFilters.date,
        subject: rollCallFilters.subject,
        semester: rollCallFilters.semester === 'ALL' ? 1 : Number(rollCallFilters.semester),
        section: rollCallFilters.section === 'ALL' ? 'A' : rollCallFilters.section,
        department: rollCallFilters.department === 'ALL' ? '' : rollCallFilters.department,
        entries,
        allowUpdate: allowUpdateMode,
      })
    );
  };

  const clearPendingSubjectError = () => {
    if (subjectError) {
      dispatch(clearSubjectError());
    }
  };

  const handleToggleAddSubject = () => {
    clearPendingSubjectError();
    setShowAddSubject((prev) => !prev);
  };

  const handleCreateCustomSubject = (e) => {
    e.preventDefault();
    const cleanName = newSubName.trim();
    const cleanCode = newSubCode.trim();
    const semNum = Number(newSubSem);
    if (!cleanName) return;

    const isDuplicate = allSubjects.some(
      (sub) =>
        sub.name.toLowerCase() === cleanName.toLowerCase() &&
        sub.department === newSubDept &&
        Number(sub.semester) === semNum
    );

    dispatch(
      addSubject({
        code: cleanCode,
        name: cleanName,
        department: newSubDept,
        semester: semNum,
      })
    );

    if (isDuplicate) {
      return;
    }

    const filterPatch = { subject: cleanName };
    if (rollCallFilters.department !== 'ALL' && rollCallFilters.department !== newSubDept) {
      filterPatch.department = newSubDept;
    }
    if (
      rollCallFilters.semester !== 'ALL' &&
      String(rollCallFilters.semester) !== String(semNum)
    ) {
      filterPatch.semester = String(semNum);
    }

    dispatch(setRollCallFilter(filterPatch));
    setNewSubName('');
    setNewSubCode('');
    setShowAddSubject(false);
  };

  if (totalStudents === 0) {
    return (
      <section className="view-section">
        <EmptyStateCard
          title="No Registered Students for Roll Call Yet"
          description="Add your students in the Student Directory first to start marking attendance, testing duplicate prevention, and updating records."
          onAddStudent={onAddStudent}
        />
      </section>
    );
  }

  return (
    <section className="view-section">
      {/* Roll Call Session Configuration Bar */}
      <div className="glass-card session-toolbar">
        <div className="section-header-row">
          <div>
            <h2>Class Roll Call Session</h2>
            <p>
              Select Date, Subject, Semester, Section &amp; Department, mark each student&apos;s
              status, and persist centrally via Redux Toolkit <code className="mono">createAsyncThunk</code>.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleToggleAddSubject}
          >
            <BookPlus size={15} />
            <span>{showAddSubject ? 'Close Subject Form' : '+ Custom Subject'}</span>
          </button>
        </div>

        <div className="filter-grid-5">
          <div className="field-group">
            <label htmlFor="rc-date">
              <Calendar size={13} /> Session Date
            </label>
            <input
              id="rc-date"
              type="date"
              className="form-control mono"
              value={rollCallFilters.date}
              onChange={(e) => dispatch(setRollCallFilter({ date: e.target.value }))}
            />
          </div>

          <div className="field-group">
            <label htmlFor="rc-dept">Department</label>
            <select
              id="rc-dept"
              className="form-control"
              value={rollCallFilters.department}
              onChange={(e) => dispatch(setRollCallFilter({ department: e.target.value }))}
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
            <label htmlFor="rc-sem">Semester</label>
            <select
              id="rc-sem"
              className="form-control"
              value={rollCallFilters.semester}
              onChange={(e) => dispatch(setRollCallFilter({ semester: e.target.value }))}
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
            <label htmlFor="rc-sec">Section</label>
            <select
              id="rc-sec"
              className="form-control"
              value={rollCallFilters.section}
              onChange={(e) => dispatch(setRollCallFilter({ section: e.target.value }))}
            >
              <option value="ALL">All Sections</option>
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group field-subject">
            <label htmlFor="rc-subject">Subject</label>
            <select
              id="rc-subject"
              className="form-control"
              value={rollCallFilters.subject}
              onChange={(e) => dispatch(setRollCallFilter({ subject: e.target.value }))}
            >
              {availableSubjects.map((sub) => (
                <option key={`${sub.code}-${sub.name}`} value={sub.name}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Custom Subject Adder */}
        {showAddSubject && (
          <form className="inline-subject-form" onSubmit={handleCreateCustomSubject}>
            <div className="inline-subject-title">
              <Plus size={15} /> Add Custom Subject to Redux <code className="mono">subjectsSlice</code>
            </div>
            {subjectError && (
              <div className="form-error-box" role="alert">
                {subjectError}
              </div>
            )}
            <div className="inline-subject-fields">
              <input
                type="text"
                className="form-control mono"
                placeholder="Code (e.g. BCA-409)"
                value={newSubCode}
                onChange={(e) => {
                  setNewSubCode(e.target.value);
                  clearPendingSubjectError();
                }}
              />
              <input
                type="text"
                className="form-control"
                placeholder="Subject Name *"
                value={newSubName}
                onChange={(e) => {
                  setNewSubName(e.target.value);
                  clearPendingSubjectError();
                }}
                required
              />
              <select
                className="form-control"
                value={newSubDept}
                onChange={(e) => {
                  setNewSubDept(e.target.value);
                  clearPendingSubjectError();
                }}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                className="form-control"
                value={newSubSem}
                onChange={(e) => {
                  setNewSubSem(Number(e.target.value));
                  clearPendingSubjectError();
                }}
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Sem {s}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary btn-sm">
                Add Subject
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  clearPendingSubjectError();
                  setShowAddSubject(false);
                }}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Strict Duplicate Prevention & Lock/Update Mode Banner */}
      {rosterData.hasExistingSession && (
        <div
          className={`glass-card duplicate-guard-banner ${
            allowUpdateMode ? 'guard-unlocked' : 'guard-locked'
          }`}
        >
          <div className="guard-left">
            <span className={`guard-icon ${allowUpdateMode ? 'icon-amber' : 'icon-indigo'}`}>
              {allowUpdateMode ? <Unlock size={19} /> : <Lock size={19} />}
            </span>
            <div>
              <div className="guard-title-row">
                <h4>
                  {allowUpdateMode
                    ? 'Update Mode Enabled — Modifying Existing Session'
                    : 'Duplicate Prevention Active — Session Already Recorded'}
                </h4>
                <span className="guard-key-chip mono">
                  {rosterData.existingCount}/{rosterData.totalInClass} saved
                </span>
              </div>
              <p>
                {allowUpdateMode ? (
                  <>
                    Changes will intentionally overwrite existing records for{' '}
                    <strong>{rollCallFilters.subject}</strong> on{' '}
                    <span className="mono">{rollCallFilters.date}</span> using composite key{' '}
                    <code className="mono">studentId::subject::date</code>.
                  </>
                ) : (
                  <>
                    Attendance already exists for <strong>{rollCallFilters.subject}</strong> on{' '}
                    <span className="mono">{rollCallFilters.date}</span>. Duplicate entries are
                    blocked automatically unless you enable Update Mode.
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${allowUpdateMode ? 'btn-secondary' : 'btn-warning'}`}
            onClick={() => setAllowUpdateMode((prev) => !prev)}
          >
            {allowUpdateMode ? (
              <>
                <Lock size={14} />
                <span>Re-Lock Duplicate Guard</span>
              </>
            ) : (
              <>
                <Unlock size={14} />
                <span>Enable Update Mode</span>
              </>
            )}
          </button>
        </div>
      )}

      {duplicateWarning && !allowUpdateMode && (
        <div className="duplicate-inline-hint">
          <ShieldAlert size={16} />
          <span>
            Redux duplicate guard prevented accidental duplicate insertion. Click{' '}
            <strong>Enable Update Mode</strong> above if you meant to update existing records.
          </span>
        </div>
      )}

      {/* Roll Call Roster Table */}
      <form onSubmit={handleSubmitSession} className="glass-card roster-card">
        <div className="roster-header">
          <div className="roster-summary-pills">
            <span className="roster-title">
              <ClipboardCheck size={17} />
              Class Roster ({rosterData.totalInClass} students)
            </span>
            <div className="draft-counts-bar mono">
              <span className="text-emerald">P: {draftCounts.P}</span>
              <span className="text-rose">A: {draftCounts.A}</span>
              <span className="text-amber">L: {draftCounts.L}</span>
              <span className="text-violet">PL: {draftCounts.PL}</span>
              <span className="text-cyan">E: {draftCounts.E}</span>
            </div>
          </div>

          <div className="roster-toolbar-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleMarkAllPresent}
              disabled={rosterData.totalInClass === 0}
            >
              <CheckCheck size={15} />
              <span>Mark All Present</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleResetToSaved}
              disabled={rosterData.totalInClass === 0}
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {rosterData.totalInClass === 0 ? (
          <div className="empty-table-state">
            <p>
              No students match{' '}
              <strong>
                {rollCallFilters.department === 'ALL'
                  ? 'All Departments'
                  : rollCallFilters.department}{' '}
                ·{' '}
                {rollCallFilters.semester === 'ALL'
                  ? 'All Semesters'
                  : `Semester ${rollCallFilters.semester}`}{' '}
                ·{' '}
                {rollCallFilters.section === 'ALL'
                  ? 'All Sections'
                  : `Section ${rollCallFilters.section}`}
              </strong>
              .
            </p>
            <div className="empty-inline-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  dispatch(
                    setRollCallFilter({
                      department: 'ALL',
                      semester: 'ALL',
                      section: 'ALL',
                    })
                  )
                }
              >
                Show All Classes
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={onAddStudent}>
                Add Student to Class
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table roll-call-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Class</th>
                    <th>Saved Record</th>
                    <th>Mark Status (1-Click)</th>
                    <th>Optional Remark</th>
                  </tr>
                </thead>
                <tbody>
                  {rosterData.roster.map((row) => (
                    <RollCallRow
                      key={row.student.id}
                      student={row.student}
                      existingRecord={row.existingRecord}
                      activeStatus={draftStatuses[row.student.id] || 'P'}
                      note={draftNotes[row.student.id] || ''}
                      onSetStatus={handleSetStatus}
                      onSetNote={handleSetNote}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="roster-footer">
              <div className="roster-footer-meta mono">
                Session Key: <span>{rollCallFilters.subject || 'No Subject'}</span> ·{' '}
                <span>{rollCallFilters.date}</span>
              </div>
              <button
                type="submit"
                className={`btn ${
                  rosterData.hasExistingSession && !allowUpdateMode
                    ? 'btn-warning'
                    : 'btn-primary'
                }`}
                disabled={isSaving || !rollCallFilters.subject || !rollCallFilters.date}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Saving via Async Thunk…</span>
                  </>
                ) : rosterData.hasExistingSession && allowUpdateMode ? (
                  <>
                    <Save size={16} />
                    <span>Update Existing Attendance ({rosterData.totalInClass})</span>
                  </>
                ) : rosterData.hasExistingSession ? (
                  <>
                    <Lock size={16} />
                    <span>Attempt Save (Test Duplicate Guard)</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Attendance Session ({rosterData.totalInClass})</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </form>

      <AttendanceFormulaLegend threshold={threshold} compact />
    </section>
  );
};

export default MarkAttendanceView;
