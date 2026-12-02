import { STORAGE_KEY, VALID_STATUS_CODES, makeAttendanceKey } from '../data/constants';

let simulateApiFailure = false;
let simulatedLatencyMs = 180;

export const setSimulateApiFailure = (enabled) => {
  simulateApiFailure = Boolean(enabled);
};

export const getSimulateApiFailure = () => simulateApiFailure;

export const setSimulatedLatencyMs = (ms) => {
  simulatedLatencyMs = Math.max(0, Number(ms) || 0);
};

const delay = (ms) =>
  ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

const readStorageSafe = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const assertNetworkHealthy = (operationName) => {
  if (simulateApiFailure) {
    throw new Error(
      `Simulated API failure during "${operationName}" (503 Service Unavailable). Disable "Simulate API Failure" or click Retry.`
    );
  }
};

/**
 * Mock Async API Layer backed by localStorage for Redux Toolkit createAsyncThunk demonstrations.
 */
export const attendanceApi = {
  async fetchStudents() {
    await delay(simulatedLatencyMs);
    assertNetworkHealthy('fetchStudents');
    const persisted = readStorageSafe();
    return Array.isArray(persisted?.students) ? persisted.students : [];
  },

  async saveStudent({ mode = 'create', originalId = null, student, existingStudents = [] }) {
    await delay(simulatedLatencyMs);
    assertNetworkHealthy('saveStudent');

    const normalizedId = String(student?.id || '').trim().toUpperCase();
    const normalizedName = String(student?.name || '').trim();
    const normalizedDept = String(student?.department || '').trim();
    const normalizedSem = Number(student?.semester);
    const normalizedSec = String(student?.section || '').trim().toUpperCase();
    const normalizedEmail = String(student?.email || '').trim().toLowerCase();

    if (!normalizedId || !normalizedName || !normalizedDept || !normalizedSem || !normalizedSec) {
      throw new Error('All required student fields (ID, Name, Department, Semester, Section) must be filled.');
    }

    const normalizedOriginalId = originalId ? String(originalId).trim().toUpperCase() : null;
    const duplicate = existingStudents.find((item) => {
      const itemId = String(item.id).trim().toUpperCase();
      if (mode === 'edit' && normalizedOriginalId && itemId === normalizedOriginalId) {
        return false;
      }
      return itemId === normalizedId;
    });

    if (duplicate) {
      throw new Error(`Student ID "${normalizedId}" already exists (${duplicate.name}). Student IDs must be unique.`);
    }

    const existingTarget =
      mode === 'edit' && normalizedOriginalId
        ? existingStudents.find(
            (item) => String(item.id).trim().toUpperCase() === normalizedOriginalId
          )
        : null;

    const nowISO = new Date().toISOString();
    const savedStudent = {
      id: normalizedId,
      name: normalizedName,
      department: normalizedDept,
      semester: normalizedSem,
      section: normalizedSec,
      email: normalizedEmail,
      createdAt: student.createdAt || existingTarget?.createdAt || nowISO,
      updatedAt: nowISO,
    };

    return {
      mode,
      originalId: normalizedOriginalId || normalizedId,
      student: savedStudent,
    };
  },

  async saveAttendanceBatch({
    date,
    subject,
    semester,
    section,
    department = '',
    entries = [],
    existingRecords = {},
    allowUpdate = false,
  }) {
    await delay(simulatedLatencyMs);
    assertNetworkHealthy('saveAttendanceBatch');

    const cleanDate = String(date || '').trim();
    const cleanSubject = String(subject || '').trim();

    if (!cleanDate || !cleanSubject) {
      throw new Error('Both Date and Subject are required before saving attendance.');
    }

    if (!Array.isArray(entries) || entries.length === 0) {
      throw new Error('Select at least one student attendance status before saving.');
    }

    const duplicateStudentIds = [];
    const nowISO = new Date().toISOString();
    const preparedRecords = [];
    let createdCount = 0;
    let updatedCount = 0;

    for (const entry of entries) {
      const studentId = String(entry.studentId || '').trim().toUpperCase();
      const status = String(entry.status || '').trim().toUpperCase();

      if (!studentId || !VALID_STATUS_CODES.has(status)) {
        throw new Error(`Invalid attendance status "${entry.status}" for student "${studentId}".`);
      }

      const key = makeAttendanceKey(studentId, cleanSubject, cleanDate);
      const existing = existingRecords[key];

      if (existing && !allowUpdate) {
        duplicateStudentIds.push(studentId);
        continue;
      }

      if (existing) {
        updatedCount += 1;
      } else {
        createdCount += 1;
      }

      preparedRecords.push({
        key,
        studentId,
        subject: cleanSubject,
        date: cleanDate,
        status,
        semester: Number(entry.semester ?? semester) || 1,
        section: String(entry.section ?? section ?? 'A').trim().toUpperCase(),
        department: String(entry.department ?? department ?? '').trim(),
        note: String(entry.note || '').trim(),
        markedAt: existing?.markedAt || nowISO,
        updatedAt: nowISO,
      });
    }

    if (duplicateStudentIds.length > 0) {
      const err = new Error(
        `Duplicate attendance prevented: ${duplicateStudentIds.length} student(s) (${duplicateStudentIds.slice(0, 3).join(', ')}${duplicateStudentIds.length > 3 ? '...' : ''}) already have attendance recorded for "${cleanSubject}" on ${cleanDate}. Enable Update Mode to intentionally modify existing records.`
      );
      err.code = 'DUPLICATE_ENTRIES';
      err.duplicateStudentIds = duplicateStudentIds;
      throw err;
    }

    return {
      records: preparedRecords,
      meta: {
        count: preparedRecords.length,
        createdCount,
        updatedCount,
        date: cleanDate,
        subject: cleanSubject,
        savedAt: nowISO,
      },
    };
  },
};
