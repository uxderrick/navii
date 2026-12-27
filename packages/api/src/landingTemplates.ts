import type { Profession } from '@usenavii/core';

type Person = { name: string; job: Profession; detail: string };

const team: Person[] = [
  { name: 'Ama Mensah', job: 'designer', detail: 'Product designer' },
  { name: 'Jules Park', job: 'developer', detail: 'Developer' },
  { name: 'Zoe Santos', job: 'photographer', detail: 'Photographer' },
  { name: 'Leo Chen', job: 'artist', detail: 'Artist' },
];
const applicants: Person[] = [
  { name: 'Kofi Adu', job: 'chef', detail: 'Head chef' },
  { name: 'Nina Lee', job: 'nurse', detail: 'Registered nurse' },
  { name: 'Eli Jones', job: 'electrician', detail: 'Electrician' },
];
const messages = ['The new icons are ready.', 'I’ll add them to the app.', 'Can we use them on profiles?'];

export const examples = [
  { id: 'team', label: 'Team directory', title: 'Design team', people: team },
  { id: 'jobs', label: 'Job board', title: 'Recent applicants', people: applicants },
  { id: 'chat', label: 'Chat', title: '# design', people: team.slice(0, 3).map((p, i) => ({ ...p, detail: messages[i]! })) },
  { id: 'profile', label: 'Profile', title: 'Profile', people: team.slice(0, 1) },
  { id: 'group', label: 'Group', title: 'Design team', people: team },
];

// Keep the image URLs identical in the preview and every copy format.
export function exampleTemplates(api: string) {
  return Object.fromEntries(examples.map(({ id, title, people }) => {
    const group = id === 'group';
    const size = group ? 64 : id === 'profile' ? 112 : 52;
    const urls = people.map(({ name, job }, i) =>
      `${api}/avatar/${i ? encodeURIComponent(name) : '__SEED__'}.svg?job=${job}&identity=classic&size=${size}__ANIM__`);
    function markup(jsx: boolean) {
      const rows = people.map(({ name, detail }, i) => {
        const margin = group && i ? -14 : 0;
        const style = jsx ? `{{borderRadius: '50%', marginLeft: ${margin}}}` : `"border-radius:50%;margin-left:${margin}px"`;
        const img = `<img src="${urls[i]}" alt="${group ? name : ''}" style=${style} />`;
        return group ? img : `  <div>\n    ${img}\n    <strong>${name}</strong> <small>${detail}</small>\n  </div>`;
      });
      return `<section>\n  <h3>${title}</h3>\n${rows.join(group ? '' : '\n')}\n</section>`;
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
