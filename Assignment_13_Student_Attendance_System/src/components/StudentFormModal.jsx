import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Loader2, Save, UserPlus, X } from 'lucide-react';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../data/constants';
import { selectStudentsList } from '../store/selectors';

const suggestNextStudentId = (students) => {
  let maxNum = 0;
  for (const student of students) {
    const match = String(student.id || '').match(/(\d+)\s*$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  const nextNum = String(maxNum + 1).padStart(3, '0');
  return `BCA-2026-${nextNum}`;
};

export const StudentFormModal = ({
  isOpen = true,
  editingStudent,
  onClose,
  onSubmit,
}) => {
  const existingStudents = useSelector(selectStudentsList);
  const isSaving = useSelector((state) => state.students.saving);

  const existingStudentsRef = useRef(existingStudents);
  existingStudentsRef.current = existingStudents;

  const editingStudentRef = useRef(editingStudent);
  editingStudentRef.current = editingStudent;

  const [form, setForm] = useState({
    id: '',
    name: '',
    department: DEPARTMENTS[0],
    semester: 4,
    section: 'A',
    email: '',
  });
  const [localError, setLocalError] = useState('');

  const editingStudentId = editingStudent?.id ?? null;

  useEffect(() => {
    if (!isOpen) return;
    const currentEditing = editingStudentRef.current;
    if (currentEditing) {
      setForm({
        id: currentEditing.id,
        name: currentEditing.name,
        department: currentEditing.department,
        semester: Number(currentEditing.semester),
        section: currentEditing.section,
        email: currentEditing.email || '',
      });
    } else {
      setForm({
        id: suggestNextStudentId(existingStudentsRef.current),
        name: '',
        department: DEPARTMENTS[0],
        semester: 4,
        section: 'A',
        email: '',
      });
    }
    setLocalError('');
  }, [isOpen, editingStudentId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (localError) setLocalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanId = form.id.trim().toUpperCase();
    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim();

    if (!cleanId) {
      setLocalError('Student ID is required (e.g., BCA-2026-001).');
      return;
    }
    if (!cleanName) {
      setLocalError('Student full name is required.');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    const isDuplicate = existingStudents.some((s) => {
      const sId = s.id.toUpperCase();
      if (editingStudent && sId === editingStudent.id.toUpperCase()) return false;
      return sId === cleanId;
    });

    if (isDuplicate) {
      setLocalError(`Student ID "${cleanId}" already exists. Student IDs must be unique.`);
      return;
    }

    const ok = await onSubmit({
      mode: editingStudent ? 'edit' : 'create',
      originalId: editingStudent ? editingStudent.id : null,
      student: {
        ...form,
        id: cleanId,
        name: cleanName,
        semester: Number(form.semester),
        email: cleanEmail,
        ...(editingStudent?.createdAt ? { createdAt: editingStudent.createdAt } : {}),
      },
    });

    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div className="modal-card glass-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="chart-icon icon-indigo">
              <UserPlus size={18} />
            </span>
            <div>
              <h3 id="student-modal-title">
                {editingStudent ? 'Edit Student Record' : 'Register New Student'}
              </h3>
              <p>Persisted asynchronously via Redux Toolkit <code className="mono">saveStudentAsync</code></p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {localError && (
            <div className="form-error-box" role="alert">
              {localError}
            </div>
          )}

          <div className="form-grid-2">
            <div className="field-group">
              <label htmlFor="stu-id">Student ID *</label>
              <input
                id="stu-id"
                type="text"
                className="form-control mono"
                placeholder="e.g. BCA-2026-001"
                value={form.id}
                onChange={(e) => handleChange('id', e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="stu-name">Full Name *</label>
              <input
                id="stu-name"
                type="text"
                className="form-control"
                placeholder="e.g. Aarav Sharma"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field-group">
              <label htmlFor="stu-dept">Department *</label>
              <select
                id="stu-dept"
                className="form-control"
                value={form.department}
                onChange={(e) => handleChange('department', e.target.value)}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="stu-sem">Semester *</label>
              <select
                id="stu-sem"
                className="form-control"
                value={form.semester}
                onChange={(e) => handleChange('semester', Number(e.target.value))}
              >
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="stu-sec">Section *</label>
              <select
                id="stu-sec"
                className="form-control"
                value={form.section}
                onChange={(e) => handleChange('section', e.target.value)}
              >
                {SECTIONS.map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="stu-email">Email Address</label>
            <input
              id="stu-email"
              type="email"
              className="form-control"
              placeholder="student@college.edu"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>{editingStudent ? 'Save Changes' : 'Add Student'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentFormModal;
