import { expect, it } from 'vitest';
import { additionalTitles, chooseProfession } from '../src/packs/professions.js';
import { createRng } from '../src/prng.js';
import { PROFESSION_GROUPS, PROFESSION_IDS as roles, createAvatar, renderGroup, selectAvatar } from '../src/index.js';

const legacyRoles = [
  'developer', 'chef', 'construction-worker', 'doctor',
  'customer-support', 'photographer', 'data-analyst', 'it-technician',
  'product-manager', 'cybersecurity-analyst', 'nurse', 'dentist',
  'pharmacist', 'surgeon', 'electrician', 'mechanic',
  'plumber', 'carpenter', 'designer', 'artist',
  'filmmaker', 'musician',
];

it('adds job gear to the Classic identity without changing any seeded features', () => {
  const professionParts = { classic: true };
  for (const seed of ['Derrick', 'Aria', 'ama', 'kofi']) {
    const classic = selectAvatar(seed);
    for (const job of roles) {
      expect(selectAvatar(seed, { job, professionParts })).toEqual({
        ...classic, profession: job, classicIdentity: true,
      });
    }
    expect(selectAvatar(seed, {
      packs: ['professions'], professionParts: { ...professionParts, eyes: 'star' },
    })).toMatchObject({ ...classic, eyes: 'star', classicIdentity: true });
  }
});

it('renders all approved roles with distinct gear', () => {
  const art = roles.map(job => {
    const svg = createAvatar('ama', { job });
    expect(svg).toContain(`data-profession="${job}"`);
    return svg.split(`data-profession="${job}"`)[1];
  });
  expect(new Set(art).size).toBe(56);
});

it('keeps the pack deterministic and honors an explicit title over other packs', () => {
  const packs = ['professions'];
  const avatar = createAvatar('kofi', { packs });
  expect(avatar).toContain('data-profession=');
  expect(createAvatar('kofi', { packs })).toBe(avatar);
  expect(createAvatar('kofi', { job: ' Sr. FRONT-END Engineer II ', packs: [...packs, 'office'] }))
    .toBe(createAvatar('kofi', { job: 'developer' }));
  expect(selectAvatar('ama', { job: 'Registered Nurse', paletteId: 'sky', mood: 'wink' }))
    .toMatchObject({ profession: 'nurse', palette: { id: 'sky' }, eyes: 'wink' });
  expect(renderGroup(['ama', 'kofi'], { job: 'UX Designer' }).match(/data-profession="designer"/g)).toHaveLength(2);
});

it('floats the face and uniform together without moving the background', () => {
  const svg = createAvatar('ama', { job: 'surgeon', animated: true, tileBg: '#abc123' });
  expect(svg.match(/class="body"/g)).toHaveLength(1);
  expect(svg).toMatch(/#abc123.*<g class="body">.*class="eyes".*data-profession="surgeon".*<\/g><\/g><\/g><\/svg>$/s);
});

it('treats blank jobs as absent and never prints or guesses an unknown title', () => {
  expect(createAvatar('ama', { job: ' ' })).toBe(createAvatar('ama'));
  for (const job of ['Business Developer', 'Software Architect', 'constructor', '<script>alert(1)</script>']) {
    const opts = { job, packs: ['professions'] };
    expect(selectAvatar('ama', opts).outfit).toBe('tie');
    expect(createAvatar('ama', opts)).not.toContain('data-profession=');
    expect(createAvatar('ama', opts)).not.toContain(job);
  }
});

it('maps 50 additional titles to the existing 22 designs', () => {
  const titles = {
    'developer': ['Android Developer', 'iOS Developer', 'DevOps Engineer'],
    'chef': ['Line Cook', 'Executive Chef'],
    'construction-worker': ['Bricklayer', 'Site Foreman'],
    'doctor': ['Cardiologist', 'Pediatrician', 'Family Physician'],
    'customer-support': ['Customer Care Agent', 'Call Center Representative', 'Customer Service Advisor'],
    'photographer': ['Photojournalist', 'Portrait Photographer'],
    'data-analyst': ['BI Analyst', 'Analytics Engineer', 'Reporting Analyst'],
    'it-technician': ['Desktop Support Technician', 'Systems Administrator', 'Network Administrator'],
    'product-manager': ['Product Lead', 'Product Director'],
    'cybersecurity-analyst': ['SOC Analyst', 'Information Security Specialist', 'Penetration Tester'],
    'nurse': ['ICU Nurse', 'Licensed Practical Nurse'],
    'dentist': ['Endodontist', 'Periodontist'],
    'pharmacist': ['Hospital Pharmacist', 'Community Pharmacist'],
    'surgeon': ['Orthopedic Surgeon', 'Cardiac Surgeon'],
    'electrician': ['Electrical Installer', 'Electrical Technician'],
    'mechanic': ['Diesel Mechanic', 'Vehicle Technician'],
    'plumber': ['Pipefitter', 'Drainage Technician'],
    'carpenter': ['Joiner', 'Cabinetmaker'],
    'designer': ['Visual Designer', 'Interaction Designer'],
    'artist': ['Animator', 'Sculptor'],
    'filmmaker': ['Cinematographer', 'Video Editor'],
    'musician': ['Pianist', 'Drummer'],
  };
  expect(new Set(Object.values(titles).flat()).size).toBe(50);
  for (const [role, examples] of Object.entries(titles)) {
    for (const job of examples) {
      expect(createAvatar('ama', { job }), job).toBe(createAvatar('ama', { job: role }));
    }
  }
});

it.each([
  ['Regional Customer Care Officer', 'customer-support'],
  ['Tier 2 Help-Desk Specialist', 'it-technician'],
  ['Principal Cyber Security Consultant', 'cybersecurity-analyst'],
  ['Lead Front-End Specialist', 'developer'],
  ['Pediatric Oncology Nurse', 'nurse'],
  ['Senior Visual Designer, Mobile', 'designer'],
  ['Contract Android Developer (Remote)', 'developer'],
  ['Digital Product Management Intern', 'product-manager'],
  ['Clinical Data Analytics Specialist', 'data-analyst'],
  ['Concert Pianist', 'musician'],
  ['Consultant Cardiologist', 'doctor'],
  ['Technical Support Agent', 'it-technician'],
])('matches whole words in %s', (job, profession) => {
  expect(selectAvatar('ama', { job }).profession).toBe(profession);
});

it.each([
  'Business Developer', 'Sales Engineer', 'Manager', 'Support', 'Analyst',
  'Mechanical Engineer', 'Nursery Assistant', 'Chef / Photographer', 'Designer & Musician',
  'Website Builder', 'House Painter', 'Pianist and Photographer',
])('keeps ambiguous or unrelated title %s neutral', job => {
  expect(selectAvatar('ama', { job }).outfit).toBe('tie');
});

it.each([
  'Senior Fullstack Developer II', 'FullStack', 'Fullstack JS', 'JavaScript Fullstack', 'Java Fullstack Engineer',
  'MERN Stack Developer', 'React Native Developer', 'Python / Django Developer',
  'Node.js Developer', 'C# Developer', 'C++ Developer', '.NET Engineer',
  'WebDeveloper', 'JavaScript Engineer', 'Ruby on Rails Developer',
  'Mobile App Developer', 'Mobile App Engineer', 'Application Developer', 'Java Application Engineer',
  'Software Development Engineer', 'AI/ML Engineer',
  'Machine Learning Engineer', 'Flutter Developer', 'WordPress Developer',
])('uses developer gear for %s without changing the classic identity', job => {
  const options = { professionParts: { classic: true } };
  expect(selectAvatar('sample', { job }).profession).toBe('developer');
  expect(createAvatar('sample', { ...options, job }))
    .toBe(createAvatar('sample', { ...options, job: 'developer' }));
});

it.each([
  'Real Estate Developer', 'Freelancer', 'Product Engineer', 'Manufacturing Test Engineer',
  'Application Engineer', 'Senior Application Engineer II', 'Mobile Engineer',
  'Automation Engineer', 'Engineer C', 'Desktop Engineer', 'React Developer and', 'and React Developer',
  'QA Consultant', 'Cloud Architect', 'Student Advisor', 'Python Student', 'Machine Learning Enthusiast',
  'JavaScript', 'React Native', 'Python Developer / Recruiter', 'Business Developer React',
  'Fullstack Consultant', 'MERN Stack', 'Data Engineering Enthusiast', 'Net Engineer', 'Pythonic Developer',
  'Chef / Photographer / Fullstack Developer',
])('does not infer a software job from %s', job => {
  expect(selectAvatar('sample', { job }).profession).toBeUndefined();
  expect(selectAvatar('sample', { job }).outfit).toBe('tie');
});

it('preserves existing matches when a title also mentions a software specialty', () => {
  expect(chooseProfession('sample', 'Python Developer / Data Scientist')).toBe('data-analyst');
  expect(chooseProfession('sample', 'UI Designer and MERN Stack Developer')).toBe('designer');
  expect(chooseProfession('sample', 'Senior IT Tech')).toBe('it-technician');
  expect(chooseProfession('sample', 'Technology Support Analyst')).toBe('it-technician');
});

it('fits every role to the eight base shapes without changing its default look', () => {
  for (const job of roles) {
    const original = createAvatar('demo', { job });
    expect(createAvatar('demo', { job, professionParts: { body: 'orb' } })).toBe(original);
    for (const body of ['tall', 'squat', 'pear', 'pebble', 'dumpling', 'taro', 'wisp'] as const) {
      const svg = createAvatar('demo', { job, professionParts: { body } });
      expect(svg).toContain(`data-profession="${job}" stroke-linejoin="round" stroke-linecap="round" transform=`);
      expect(svg).not.toMatch(/NaN|undefined/);
    }
  }
});

it('keeps overrides scoped to professions and preserves unrelated seeded choices', () => {
  const professionParts = { eyes: 'star', accessory: 'none', body: 'pear' } as const;
  const opts = { job: 'doctor', mood: 'serious' } as const;
  expect(selectAvatar('a', { ...opts, professionParts })).toEqual({ ...selectAvatar('a', opts), ...professionParts });
  expect(selectAvatar('a', { packs: ['professions'], professionParts })).toMatchObject(professionParts);
  expect(createAvatar('a', { professionParts })).toBe(createAvatar('a'));
  expect(selectAvatar('a', { job: 'unknown', professionParts })).toMatchObject({ ...professionParts, outfit: 'tie' });
});

it('lists each role once and resolves the new titles', () => {
  expect(Object.values(PROFESSION_GROUPS).flat().sort()).toEqual([...roles].sort());
  expect(new Set(Object.values(additionalTitles).flat()).size).toBe(168);
  for (const [role, titles] of Object.entries(additionalTitles)) {
    for (const title of titles) {
      expect(chooseProfession('ama', title), title).toBe(role);
      expect(chooseProfession('ama', 'Senior ' + title), title).toBe(role);
    }
  }
  expect(chooseProfession('ama', 'Nursery Teacher')).toBe('teacher');
});

it('preserves automatic profession assignments from v0.31', () => {
  for (let i = 0; i < 100; i++) {
    expect(chooseProfession(String(i), '')).toBe(createRng('professions:' + i).pick(legacyRoles));
  }
});
