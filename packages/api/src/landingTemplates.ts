import { PROFESSION_IDS, type Profession } from '@usenavii/core';

type Person = { name: string; job: Profession; detail: string };

const team: Person[] = [
  { name: 'Ama Mensah', job: 'designer', detail: 'Product designer' },
  { name: 'Jules Park', job: 'developer', detail: 'Developer' },
  { name: 'Zoe Santos', job: 'photographer', detail: 'Photographer' },
  { name: 'Leo Chen', job: 'artist', detail: 'Artist' },
  { name: 'Esi Mensah', job: 'designer', detail: 'Design' },
  { name: 'Lila Cole', job: 'developer', detail: 'Engineering' },
  { name: 'Mina Park', job: 'artist', detail: 'Illustration' },
  { name: 'Sam Rivera', job: 'teacher', detail: 'Education' },
];
const messages = ['The new icons are ready.', 'Can we try them on profiles?'];

export const examples = [
  { id: 'inbox', size: 44, label: 'Messaging Inbox', path: 'templates/messaging-inbox', people: team },
  { id: 'team', size: 38, label: 'Team Directory', path: 'components/team-directory', people: team },
  { id: 'picker', size: 34, label: 'People Picker', path: 'components/people-picker', people: team.slice(0, 4) },
  { id: 'board', size: 30, label: 'Project Board', path: 'templates/project-board', people: team },
  { id: 'chat', size: 36, label: 'Comment Thread', path: 'components/comment-thread',
    people: team.slice(0, 2).map((person, i) => ({ ...person, detail: messages[i]! })) },
  { id: 'profile', size: 76, label: 'Profile Card', path: 'components/profile-card', people: team.slice(0, 1) },
];

export const formats = {
  html: 'HTML', react: 'React', next: 'Next.js', vue: 'Vue', svelte: 'Svelte', curl: 'curl', fetch: 'fetch', url: 'URL',
};

export function fillTemplate(template: string, seed: string, animated: boolean) {
  // Protect literal percent signs from the avatar route's second decode.
  const encoded = encodeURIComponent(seed).replaceAll('%25', '%2525').replaceAll("'", '%27');
  // Encode template delimiters too, since the same text is copied into JSX, Vue and Svelte.
  const name = seed.replace(/[&<>{}]/g, ch => `&#${ch.charCodeAt(0)};`);
  return template.replace(/__ANIM__|__SEED__|__NAME__/g, token => {
    if (token === '__NAME__') return name;
    if (token === '__SEED__') return encoded;
    return animated ? '&animated=1' : '';
  });
}

export function examplePeople(example: typeof examples[number], avatar: URLSearchParams) {
  const selected = avatar.get('job');
  const job = PROFESSION_IDS.find(id => id === selected);
  if (!job) return example.people;
  const role = job === 'dj' ? 'DJ' : job[0]!.toUpperCase() + job.slice(1).replaceAll('-', ' ');
  return example.people.map((person, index) => index ? person : {
    ...person, job, detail: example.id === 'chat' ? person.detail : role,
  });
}

// Keep the image URLs identical in the preview and every copy format.
export function exampleTemplates(api: string, avatar?: URLSearchParams) {
  const job = avatar?.get('job');
  const pack = avatar?.get('packs');
  const look = job ? `job=${encodeURIComponent(job)}&identity=classic&` : pack ? `packs=${encodeURIComponent(pack)}&` : '';
  return Object.fromEntries(examples.map(example => {
    const { id, label, size } = example;
    const people = avatar ? examplePeople(example, avatar) : example.people;
    const urls = people.map(({ name, job }, i) =>
      `${api}/avatar/${i ? encodeURIComponent(name) : '__SEED__'}.svg?${i || !avatar ? `job=${job}&identity=classic&` : look}size=${size}__ANIM__`);
    function markup(jsx: boolean) {
      const rows = people.map(({ name, detail }, i) => {
        const style = jsx ? "{{borderRadius: '50%'}}" : '"border-radius:50%"';
        return `  <div>\n    <img src="${urls[i]}" alt="" style=${style} />\n    <strong>${i ? name : '__NAME__'}</strong> <small>${detail}</small>\n  </div>`;
      });
      return `<section>\n  <h3>${label}</h3>\n${rows.join('\n')}\n</section>`;
    }
    const html = markup(false);
    const react = `export default function Example() {\n  return (\n    ${markup(true).replaceAll('\n', '\n    ')}\n  );\n}`;
    return [id, {
      urls, html, react, next: react,
      vue: `<template>\n${html}\n</template>`,
      svelte: html,
      curl: urls.map((url, i) => `curl -o avatar-${i + 1}.svg '${url}'`).join('\n'),
      fetch: `const avatars = await Promise.all(\n  ${JSON.stringify(urls, null, 2)}.map(url => fetch(url).then(r => r.text()))\n);`,
      url: urls.join('\n'),
    }];
  }));
}
