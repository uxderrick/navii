import { expect, it } from 'vitest';
import { createAvatar } from '../src/index.js';
import { chooseProfession } from '../src/packs/professions.js';

it.each([
  'Student', 'BTech CSE UG', 'Computer Science Engineering Student',
  'Computer Science Master Student', 'Computer Science Student', 'Computer Science Undergraduate',
  'CS Major', 'CS Sophmore Student', 'CS Undergraduate', 'CSE Student', 'ECE Undergraduate',
  'Grad Student', 'IT Student', 'MS CS Student @ ABCU', 'MSISOM Student @ University of Example',
  'Post-Graduate Student', 'Software Student', 'SQL/Java/Python | Computer Science Student',
  'Student (MS in CS)', 'Student | Aspiring Robotics Engineer', 'Undergrad Student',
])('selects the Student design for %s', job => {
  expect(chooseProfession('sample', job)).toBe('student');
  expect(createAvatar('sample', { job })).toBe(createAvatar('sample', { job: 'student' }));
});

it.each([
  'Student Advisor', 'Student Services', 'Former Student', 'Student Recruiter',
  'Python Student', 'CS', 'Computer Science Graduate', 'Junior Developer | Computer Science Student',
  'Student | Robotics Engineer', 'SW Developer (Student)', 'Teacher / Pilot / Student',
])('avoids guessing from %s', job => {
  expect(chooseProfession('sample', job)).toBeUndefined();
});

it('preserves an existing job when the title also mentions study', () => {
  expect(chooseProfession('sample', 'Teacher / Student')).toBe('teacher');
});
