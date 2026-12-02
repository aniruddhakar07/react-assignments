import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import {
  addSubject,
  clearSubjectError,
  removeSubject,
  resetSubjects,
} from '../store/slices/subjectsSlice';
import { DEFAULT_SUBJECTS } from '../data/constants';

describe('subjectsSlice (catalog, custom subjects, duplicate prevention & reset)', () => {
  it('initializes with DEFAULT_SUBJECTS and no error', () => {
    const store = createAppStore();
    expect(store.getState().subjects.items).toEqual(DEFAULT_SUBJECTS);
    expect(store.getState().subjects.error).toBeNull();
  });

  it('adds custom subjects with explicit or auto-generated codes', () => {
    const store = createAppStore();

    store.dispatch(
      addSubject({
        code: ' bca-499 ',
        name: 'GraphQL & State Systems',
        department: 'BCA',
        semester: 4,
      })
    );

    const addedExplicit = store.getState().subjects.items.find(
      (s) => s.name === 'GraphQL & State Systems'
    );
    expect(addedExplicit).toMatchObject({
      code: 'BCA-499',
      name: 'GraphQL & State Systems',
      department: 'BCA',
      semester: 4,
      isCustom: true,
    });

    store.dispatch(
      addSubject({
        code: '',
        name: 'Applied Robotics Lab',
        department: 'Mechanical (ME)',
        semester: 6,
      })
    );
    const addedAuto = store.getState().subjects.items.find(
      (s) => s.name === 'Applied Robotics Lab'
    );
    expect(addedAuto.code).toMatch(/^MEC-60\d+$/);
    expect(addedAuto.isCustom).toBe(true);
    expect(store.getState().subjects.error).toBeNull();
  });

  it('prevents duplicate subjects (case-insensitive) for same department/semester and validates required fields', () => {
    const store = createAppStore();

    store.dispatch(addSubject({ code: '', name: '   ', department: 'BCA', semester: 4 }));
    expect(store.getState().subjects.error).toMatch(/required/i);

    store.dispatch(clearSubjectError());
    expect(store.getState().subjects.error).toBeNull();

    // Duplicate of default BCA Semester 4 "Operating Systems"
    store.dispatch(
      addSubject({
        code: 'BCA-999',
        name: 'operating systems',
        department: 'BCA',
        semester: 4,
      })
    );
    expect(store.getState().subjects.error).toMatch(/already exists/i);
    expect(store.getState().subjects.items).toHaveLength(DEFAULT_SUBJECTS.length);
  });

  it('removes only custom subjects and restores defaults on resetSubjects', () => {
    const store = createAppStore();

    // Attempting to remove a default subject does nothing
    const defaultSub = DEFAULT_SUBJECTS[0];
    store.dispatch(removeSubject({ code: defaultSub.code, name: defaultSub.name }));
    expect(store.getState().subjects.items).toHaveLength(DEFAULT_SUBJECTS.length);

    // Add and remove custom subject
    store.dispatch(
      addSubject({
        code: 'CS-799',
        name: 'Quantum Computing Intro',
        department: 'Computer Science (CS)',
        semester: 7,
      })
    );
    expect(store.getState().subjects.items).toHaveLength(DEFAULT_SUBJECTS.length + 1);

    store.dispatch(removeSubject({ code: 'CS-799', name: 'Quantum Computing Intro' }));
    expect(store.getState().subjects.items).toHaveLength(DEFAULT_SUBJECTS.length);

    // Reset clears all custom subjects
    store.dispatch(
      addSubject({
        code: 'IT-799',
        name: 'Edge Computing',
        department: 'Information Technology (IT)',
        semester: 7,
      })
    );
    store.dispatch(resetSubjects());
    expect(store.getState().subjects.items).toEqual(DEFAULT_SUBJECTS);
    expect(store.getState().subjects.error).toBeNull();
  });
});
