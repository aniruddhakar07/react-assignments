export const STORAGE_KEY = 'attendsync_redux_state_v2';

export const DEFAULT_LOW_ATTENDANCE_THRESHOLD = 45;
export const MIN_THRESHOLD = 10;
export const MAX_THRESHOLD = 95;

export const ATTENDANCE_STATUS_ORDER = ['P', 'A', 'L', 'PL', 'E'];

export const ATTENDANCE_STATUSES = {
  P: {
    code: 'P',
    label: 'Present',
    shortLabel: 'Present',
    description: 'Student attended the session on time',
    countsAsAttended: true,
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(16, 185, 129, 0.42)',
    text: '#6ee7b7',
  },
  A: {
    code: 'A',
    label: 'Absent',
    shortLabel: 'Absent',
    description: 'Student missed the class without excuse',
    countsAsAttended: false,
    color: '#f43f5e',
    bg: 'rgba(244, 63, 94, 0.16)',
    border: 'rgba(244, 63, 94, 0.42)',
    text: '#fda4af',
  },
  L: {
    code: 'L',
    label: 'Late',
    shortLabel: 'Late',
    description: 'Arrived late — tracked in Late KPI & counts as attended',
    countsAsAttended: true,
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.42)',
    text: '#fcd34d',
  },
  PL: {
    code: 'PL',
    label: 'Internship Placed',
    shortLabel: 'Internship',
    description: 'Excused on approved industry internship placement',
    countsAsAttended: true,
    color: '#8b5cf6',
    bg: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(139, 92, 246, 0.42)',
    text: '#c4b5fd',
  },
  E: {
    code: 'E',
    label: 'Official Engagement',
    shortLabel: 'Engagement',
    description: 'Excused for official college event, seminar, or duty',
    countsAsAttended: true,
    color: '#06b6d4',
    bg: 'rgba(6, 182, 212, 0.16)',
    border: 'rgba(6, 182, 212, 0.42)',
    text: '#67e8f9',
  },
};

export const VALID_STATUS_CODES = new Set(ATTENDANCE_STATUS_ORDER);

export const DEPARTMENTS = [
  'BCA',
  'Computer Science (CS)',
  'Information Technology (IT)',
  'Electronics (ECE)',
  'Mechanical (ME)',
];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export const SECTIONS = ['A', 'B', 'C', 'D'];

export const DEFAULT_SUBJECTS = [
  // BCA
  { code: 'BCA-101', name: 'Programming in C', department: 'BCA', semester: 1 },
  { code: 'BCA-201', name: 'Data Structures & Algorithms', department: 'BCA', semester: 2 },
  { code: 'BCA-301', name: 'Object-Oriented Programming', department: 'BCA', semester: 3 },
  { code: 'BCA-401', name: 'React & Modern Frontend Engineering', department: 'BCA', semester: 4 },
  { code: 'BCA-402', name: 'Database Management Systems', department: 'BCA', semester: 4 },
  { code: 'BCA-403', name: 'Operating Systems', department: 'BCA', semester: 4 },
  { code: 'BCA-404', name: 'Computer Networks', department: 'BCA', semester: 4 },
  { code: 'BCA-501', name: 'Cloud Computing Essentials', department: 'BCA', semester: 5 },
  { code: 'BCA-601', name: 'Machine Learning Foundations', department: 'BCA', semester: 6 },

  // Computer Science (CS)
  { code: 'CS-101', name: 'Discrete Mathematics', department: 'Computer Science (CS)', semester: 1 },
  { code: 'CS-201', name: 'Digital Logic Design', department: 'Computer Science (CS)', semester: 2 },
  { code: 'CS-301', name: 'Algorithms & Complexity', department: 'Computer Science (CS)', semester: 3 },
  { code: 'CS-401', name: 'Software Engineering', department: 'Computer Science (CS)', semester: 4 },
  { code: 'CS-501', name: 'Compiler Design', department: 'Computer Science (CS)', semester: 5 },
  { code: 'CS-601', name: 'Distributed Systems', department: 'Computer Science (CS)', semester: 6 },
  { code: 'CS-602', name: 'Artificial Intelligence', department: 'Computer Science (CS)', semester: 6 },
  { code: 'CS-701', name: 'Cybersecurity & Cryptography', department: 'Computer Science (CS)', semester: 7 },
  { code: 'CS-801', name: 'Capstone Systems Architecture', department: 'Computer Science (CS)', semester: 8 },

  // Information Technology (IT)
  { code: 'IT-201', name: 'Web Technologies', department: 'Information Technology (IT)', semester: 2 },
  { code: 'IT-401', name: 'Full-Stack Application Design', department: 'Information Technology (IT)', semester: 4 },
  { code: 'IT-501', name: 'Information Security', department: 'Information Technology (IT)', semester: 5 },
  { code: 'IT-601', name: 'DevOps & Site Reliability', department: 'Information Technology (IT)', semester: 6 },

  // Electronics (ECE)
  { code: 'ECE-201', name: 'Signals & Systems', department: 'Electronics (ECE)', semester: 2 },
  { code: 'ECE-401', name: 'Microprocessors & Embedded Systems', department: 'Electronics (ECE)', semester: 4 },
  { code: 'ECE-601', name: 'VLSI Circuit Design', department: 'Electronics (ECE)', semester: 6 },

  // Mechanical (ME)
  { code: 'ME-201', name: 'Engineering Thermodynamics', department: 'Mechanical (ME)', semester: 2 },
  { code: 'ME-401', name: 'Fluid Mechanics', department: 'Mechanical (ME)', semester: 4 },
  { code: 'ME-601', name: 'CAD/CAM & Robotics', department: 'Mechanical (ME)', semester: 6 },
];

export const isStatusAttended = (status) =>
  Boolean(ATTENDANCE_STATUSES[status]?.countsAsAttended);

export const makeAttendanceKey = (studentId, subject, date) =>
  `${String(studentId || '').trim().toUpperCase()}::${String(subject || '').trim()}::${String(date || '').trim()}`;

export const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};
