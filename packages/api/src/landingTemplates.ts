import type { Profession } from '@usenavii/core';

type Person = { name: string; job: Profession; detail: string };

const team: Person[] = [
  { name: 'Ama Mensah', job: 'designer', detail: 'Product designer' },
  { name: 'Jules Park', job: 'developer', detail: 'Developer' },
  { name: 'Zoe Santos', job: 'photographer', detail: 'Photographer' },
  { name: 'Leo Chen', job: 'artist', detail: 'Artist' },
];
const messages = ['The new icons are ready.', 'Can we try them on profiles?'];

export const examples = [
  { id: 'picker', label: 'People Picker', title: 'Team members', people: team, tint: '#e8e2ff' },
  { id: 'team', label: 'Team Directory', title: 'Design team', people: team, tint: '#dbf5ed' },
  { id: 'review', label: 'Reviewer Picker', title: 'Reviewers', people: team, tint: '#ffe7d2' },
  { id: 'chat', label: 'Comment Thread', title: 'Comments', people: team.slice(0, 2).map((p, i) => ({ ...p, detail: messages[i]! })), tint: '#e1f0ff' },
  { id: 'profile', label: 'Profile Card', title: 'Profile', people: team.slice(0, 1), tint: '#ffe5ee' },
  { id: 'group', label: 'Avatar Group', title: 'Design team', people: team, tint: '#eaf5d9' },
].map(item => ({ ...item, slug: item.label.toLowerCase().replaceAll(' ', '-') }));

export const formats = {
  html: 'HTML', react: 'React', next: 'Next.js', vue: 'Vue', svelte: 'Svelte', curl: 'curl', fetch: 'fetch', url: 'URL',
};

export function fillTemplate(template: string, seed: string, animated: boolean) {
  const encoded = encodeURIComponent(seed).replaceAll("'", '%27');
  return template.replaceAll('__ANIM__', animated ? '&animated=1' : '').replaceAll('__SEED__', encoded);
}

// Keep the image URLs identical in the preview and every copy format.
export function exampleTemplates(api: string) {
  return Object.fromEntries(examples.map(({ id, title, people }) => {
    const group = id === 'group';
    const size = group ? 48 : id === 'profile' ? 76 : id === 'picker' ? 34 : id === 'chat' ? 36 : 38;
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
