import { expect, it } from 'vitest';
import { createAvatar, selectAvatar } from '../src/index.js';

const examples = {
  'developer-data': ['Software Engineer / Data Scientist', 'Data Analyst | Software Developer',
    'Software & Data Engineer', 'Python Developer | Data Scientist | Full Stack Developer',
    'Fintech Software Engineer and Data Analyst', 'Python Developer / Data Engineer'],
  'developer-designer': ['Web Developer and Designer', 'UX Designer / Front End Dev',
    'I am a Web Developer and UIUX Designer', 'Software Engineer and Product Designer'],
  'data-engineer': ['Data Engineer', 'Junior Big Data Engineer'],
  'qa-engineer': ['QA Engineer', 'Software QA Engineer', 'QA Lead/SDET', 'Quality Assurance Engineer'],
  'cloud-devops': ['Cloud Application Engineer', 'Cloud Engineer', 'Cloud Solutions Architect',
    'DevOps Practitioner', 'K8s Specialist, DevOps and Cloud Engineer'],
};

for (const [role, titles] of Object.entries(examples)) {
  it.each(titles)('selects the intended gear for %s', job => {
    expect(selectAvatar('sample', { job }).profession).toBe(role);
    expect(createAvatar('sample', { job })).toBe(createAvatar('sample', { job: role }));
  });
}

it.each([
  'QA', 'Manufacturing Test Engineer', 'DevOps Engineering', 'Cloud Enthusiast',
  'Data Engineer / Cloud Architect', 'Web Developer and Designer / Photographer',
  'Aspiring Cloud Engineer', 'Former Data Engineer', 'QA Engineer and Data Engineer',
  'Cloud Architect', 'DevOps and Cloud Enthusiast', 'Developer / Analyst',
  'Full Stack Developer | Designer | Ethical Hacker', 'Data Engineering',
])('leaves unsupported combinations or incomplete titles neutral for %s', job => {
  expect(selectAvatar('sample', { job }).profession).toBeUndefined();
});

it.each([
  ['Web Developer & QA Engineer', 'developer'],
  ['Data Scientist / Python Developer', 'data-analyst'],
  ['Lead Full Stack Developer, Cloud Solution Architect', 'developer'],
])('retains the previous role for %s', (job, expected) => {
  expect(selectAvatar('sample', { job }).profession).toBe(expected);
});
