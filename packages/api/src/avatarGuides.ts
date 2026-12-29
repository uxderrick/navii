import { createAvatar, PROFESSION_IDS, type Profession } from '@usenavii/core';

const api = process.env['NAVII_API_BASE'] ?? 'https://api.navii.dev';
const site = process.env['NAVII_SITE_BASE'] ?? 'https://navii.dev';
const seed = 'u_7f3a2c';
const roles: Profession[] = ['chef', 'nurse', 'pilot'];
const image = (job: string) => `${api}/avatar/${seed}.svg?job=${job}&identity=classic`;

type Step = {
  title: string;
  text: string;
  examples: string[];
};

type Guide = {
  slug: string;
  title: string;
  heading: string;
  summary: string;
  steps: Step[];
  check: string;
  reference: string;
  icon: Profession;
};

export const guides: Guide[] = [
  {
    slug: 'job-board', title: 'Job boards', icon: 'pilot',
    heading: 'Profession avatars for job boards',
    summary: `Give one person different outfits across ${PROFESSION_IDS.length} professions. Keep their face, shape and color as they change roles.`,
    steps: [
      {
        title: 'Change the job, keep the face',
        text: 'Use the same public ID for every application. Set identity=classic and change only the job. Try the chef, nurse and pilot URLs below.',
        examples: roles.map(image),
      },
      {
        title: 'Match a job title in your app',
        text: 'Pass the title from your listing to the JavaScript SDK. It matches aliases such as ICU Nurse locally. An unknown job gets a neutral tie. Omit job for a plain mascot.',
        examples: ['npm i @usenavii/core', `import { createAvatar } from '@usenavii/core'

const portrait = createAvatar('${seed}', {
  job: 'ICU Nurse',
  professionParts: { classic: true }
})`],
      },
    ],
    check: 'Compare the nurse and pilot. Their tools should change while the face stays familiar. For private titles, use the local SDK or send only a public role ID.',
    reference: 'professions',
  },
  {
    slug: 'team-directory', title: 'Team directories', icon: 'designer',
    heading: 'Team avatars when photos are missing',
    summary: 'Keep uploaded photos in your directory. Show a stable mascot when a photo is missing or fails to load.',
    steps: [
      {
        title: 'Give each teammate a fallback',
        text: 'Put this image beside a visible name. The public ID stays the same when a teammate edits their name.',
        examples: [`<img id="member-photo" width="64" height="64" alt=""
  src="${api}/avatar/${seed}.svg?size=64" />`],
      },
      {
        title: 'Show the photo when it loads',
        text: 'Run this JavaScript after the image. Pass a trusted photo URL from your profile data. Call it again after a replacement or removal.',
        examples: [`const photo = document.querySelector('#member-photo')
const fallback = photo.src

function showPhoto(url) {
  photo.onerror = () => {
    photo.onerror = null
    photo.src = fallback
  }
  photo.src = url || fallback
}

showPhoto('/photos/ama.jpg')`],
      },
    ],
    check: 'Try a valid photo, a broken link and an empty string. The last two should show the same mascot. Clear the error handler before retrying the fallback to avoid a loop.',
    reference: 'recipes',
  },
  {
    slug: 'react-chat', title: 'React chat', icon: 'developer',
    heading: 'Message avatars in React',
    summary: 'Give each author a recognizable face across conversations, even if they change their display name.',
    steps: [
      {
        title: 'Render by author ID',
        text: 'Install the React package. Use the author ID as the seed and the message ID as the list key. The avatar renders locally beside the name.',
        examples: ['npm i @usenavii/react', `import { Navii } from '@usenavii/react'

export function Messages({ messages }) {
  return messages.map(({ id, author, text }) => (
    <article key={id}>
      <Navii seed={author.id} size={36} />
      <strong>{author.name}</strong>
      <p>{text}</p>
    </article>
  ))
}`],
      },
      {
        title: 'Try two messages',
        text: 'Render this example in the same JSX file. Both messages belong to the same account.',
        examples: [`const author = { id: '${seed}', name: 'Ama' }
export const chat = <Messages messages={[
  { id: 'm1', author, text: 'Ready?' },
  { id: 'm2', author, text: 'See you at ten.' }
]} />`],
      },
    ],
    check: 'Edit the name and reorder the messages. The author should keep the same avatar. For TypeScript, type the messages prop with your app’s message model.',
    reference: 'sdk-react',
  },
  {
    slug: 'offline-avatars', title: 'Offline avatars', icon: 'teacher',
    heading: 'Generate avatars offline',
    summary: 'Create SVG avatars on the device without sending account IDs to an image service.',
    steps: [
      {
        title: 'Bundle the generator',
        text: 'Install the package during development. Import it into your browser bundle. The generator needs no network requests at runtime.',
        examples: ['npm i @usenavii/core', `import { createAvatar } from '@usenavii/core'

const svg = createAvatar('${seed}', { size: 96 })`],
      },
      {
        title: 'Display the SVG locally',
        text: 'Add this to the same browser module after the page loads. If your image policy blocks data URLs, use the inline React component instead.',
        examples: [`const avatar = new Image(96, 96)
avatar.alt = 'Ama'
avatar.src = 'data:image/svg+xml,' + encodeURIComponent(svg)
document.body.append(avatar)`],
      },
    ],
    check: 'Load the bundle, disconnect and generate another avatar. Check the network panel for image requests. To start the entire app offline, cache its files separately.',
    reference: 'sdk-core',
  },
  {
    slug: 'no-code', title: 'No-code tools', icon: 'artist',
    heading: 'Avatar URLs for no-code tools',
    summary: 'Paste an image URL into a profile field. No plugin, account or API key required.',
    steps: [
      {
        title: 'Choose an image format',
        text: 'Paste the first URL into an image source field that accepts SVG. For tools that require a bitmap, use the second URL for a 256-pixel PNG.',
        examples: [`${api}/avatar/${seed}.svg?size=96`, `${api}/avatar/${seed}.png?size=256`],
      },
      {
        title: 'Connect a collection',
        text: 'Replace u_7f3a2c with the public ID field from each row. Use letters, digits and underscores for a URL-safe ID. This example adds a pilot uniform.',
        examples: [image('pilot')],
      },
    ],
    check: 'Preview two rows, then reload. Each row should retain its own image. Avoid random URLs for profiles. Use the local SDK if IDs must stay on the device.',
    reference: 'http-api',
  },
];

const privacy = 'Use a stable, opaque public ID. Keep emails, names and secrets out of avatar URLs.';
const pageUrl = (guide: Guide) => `${site}/docs/${guide.slug}`;

function portrait(job: Profession, id: string) {
  const svg = createAvatar(id, { job, size: 240, professionParts: { classic: true } });
  return `<img alt="" width="120" height="120" src="data:image/svg+xml,${encodeURIComponent(svg)}">`;
}

export function roleStrip() {
  return `<div class="role-strip">${roles.map(role =>
    `<figure>${portrait(role, seed)}<figcaption>${role}</figcaption></figure>`
  ).join('')}</div>`;
}

export function guideIndex() {
  return `<header class="page-head"><h1>Avatar guides</h1>
    <p class="lede">Choose an example for your app, from a single image URL to offline rendering.</p></header>
    <nav class="guide-index" aria-label="Avatar guides">${guides.map(g =>
      `<a href="/docs/${g.slug}">${g.slug === 'job-board' ? roleStrip() : portrait(g.icon, g.slug)}
        <span><strong>${g.heading} →</strong>${g.summary}</span></a>`
    ).join('')}</nav>
    <p>For AI assistants, use the <a href="/llms.txt">documentation index</a> or <a href="/llms-full.txt">all five guides in Markdown</a>.</p>`;
}

export function guidePage(g: Guide, escape: (s: string) => string) {
  return `<header class="page-head"><h1>${g.heading}</h1><p class="lede">${g.summary}</p></header>
    ${g.slug === 'job-board' ? roleStrip() : ''}
    ${g.steps.map(step => `<section><h2>${step.title}</h2><p>${step.text}</p>
      ${step.examples.map(code => `<pre class="code"><code>${escape(code)}</code></pre>`).join('')}
    </section>`).join('')}
    ${g.slug === 'job-board' ? '<p><a href="/builder#professions">Try other roles in the Builder →</a></p>' : ''}
    <section><h2>Check the result</h2><p>${g.check}</p><p>${privacy}</p>
    <p><a href="/docs/${g.reference}">Read the reference →</a> · <a href="/docs/${g.slug}.md">Markdown</a></p></section>`;
}

export function guideMarkdown(g: Guide) {
  return [`# ${g.heading}`, g.summary, privacy, ...g.steps.flatMap(step =>
    [`## ${step.title}`, step.text, ...step.examples.map(code =>
      ['```', code, '```'].join('\n'))]),
    '## Check the result', g.check, `[Reference](${site}/docs/${g.reference})`, `[Web guide](${pageUrl(g)})`,
  ].join('\n\n') + '\n';
}

export function assistantIndex() {
  return [`# Navii`, '', '> Deterministic illustrated avatars for web apps. Use a hosted URL for public IDs or @usenavii/core for offline SVG generation.',
    '', privacy, 'Prefer a valid uploaded photo. Keep the seed stable across role changes and use identity=classic with job for profession avatars.',
    '', '## Job titles and uniforms', '',
    'Use the built-in Professions pack for job boards. No custom artwork or model training is required for supported roles.',
    'Example: ' + image('nurse'),
    'Change job=nurse to job=pilot while preserving the ID and identity=classic. In JavaScript use professionParts: { classic: true } with job.',
    '', '## Guides', '', ...guides.map(g => `- [${g.heading}](${pageUrl(g)}.md): ${g.summary}`),
    '', '## Reference', '', ...['professions', 'quickstart', 'http-api', 'rate-limits', 'sdk-core', 'sdk-react'].map(slug =>
      `- [${slug}](${site}/docs/${slug})`),
    `- [Combined guides](${site}/llms-full.txt)`, '',
  ].join('\n');
}
