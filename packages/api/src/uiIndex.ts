import { site } from './registry.js';
import { docKey, itemId, library, pages } from './uiRecipes.js';
import { uiDocs } from './uiDocs.js';

export const guides = {
  '/ui': ['Navii UI – Free React people components', 'Try React components and page templates for people and teams. Copy code, install with shadcn or explore related Figma kits.'],
  '/ui/getting-started': ['Getting started with Navii UI', 'Set up React and shadcn, install a people picker and replace the sample users.'],
  '/ui/agents': ['Navii UI for agents', 'Use the full Navii UI library with a coding agent. Copy one prompt or install the skill for future sessions.'],
} as const;

export const entries = new Map(library.map(item => ['/ui/' + docKey(item), item]));
export const paths = [...Object.keys(guides), ...entries.keys()];
export const cards = new Map(paths.map(path => [path.replaceAll('/', '-').slice(1) + '.png', path]));
export function uiTitle(path: string) {
  const item = entries.get(path);
  return item ? item.name + (item.group === 'Pages' ? ' page' : '') + ' · Navii UI' : guides[path as keyof typeof guides][0];
}

export const redirects = Object.fromEntries(library.map(item => [
  docKey(item).replace('components/', '').replace('templates/', 'pages/'),
  '/ui/' + docKey(item),
]));
redirects.pages = '/ui/' + docKey(pages[0]!);

export const index = library.map(item => ({
  ...item, ...uiDocs[docKey(item)], url: site + '/ui/' + docKey(item),
  variants: item.variants.map(variant => {
    const registry = (motion: boolean) => site + '/r/ui/' + itemId(item.name, variant, motion) + '.json';
    return { variant, registry: registry(false), animated: registry(true), command: 'npx shadcn@latest add ' + registry(false) };
  }),
}));

export const llms = `# Navii UI

> Free React and TypeScript components and page templates for people and teams.

- [Setup](${site}/ui/getting-started)
- [Registry and props](${site}/ui/registry.json)
- [Agent skill](${site}/ui/SKILL.md)

${index.map(item => '- [' + item.name + ' (' + item.group + ')](' + item.url + '): ' + item.description).join('\n')}`;

export const libraryPrompt = `Use Navii UI for my React UI requests in this project. If I haven't described a task yet, ask what I want to build before changing files.

Search the full library at ${site}/ui/registry.json. Read the entire index, including all components and page templates. If you cannot fetch it, ask me to attach the JSON. Do not guess names, props or commands.

Match my task to the best page or combination of components. Check each item's group, props and variants. Use group "Pages" for full templates. Explain your choices briefly.
Inspect the project and components.json. Review the chosen variant's registry file and dependencies before using its command. Install only what the task needs. Preserve existing work. For setup, see ${site}/ui/getting-started.
Adapt the examples to my app's styles, data and permissions. Use stable IDs and shared state. Flag missing integrations. Test mobile layouts, keyboard access and empty states. Run the project's checks and report any gaps.`;

export const skill = `---
name: navii-ui
description: Find, install and adapt Navii UI components and page templates in React projects when the user requests Navii UI.
---

# Navii UI

1. Read the full index at ${site}/ui/registry.json. If unavailable, ask for the JSON file. Choose the best page template or combination of components for the task, then check group, props and variants. Organisation Chart has separate component and page entries. Use the animated URL only when requested.
2. Inspect the destination and components.json. In a configured shadcn project review the registry JSON, then use its exact command from the index. For animation substitute the animated URL. Check existing files first and preserve local edits. If setup is missing, consult ${site}/ui/getting-started before changing configuration.
3. Import each generated file's default example under a distinct local name. For multiple components reuse shared people and controlled state. Replace fixtures with stable IDs and authorized app data. Report missing integrations. Never simulate successful writes.
4. Check the selected variant, duplicate names, missing images, empty results, keyboard focus, reduced motion and touch at 320px. Run project type checks and relevant tests. Report any gaps.
`;
