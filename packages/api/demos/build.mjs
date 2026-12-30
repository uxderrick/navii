import { build } from 'esbuild';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { examples, itemId, uiSources, snippet, pages, pageSources, displaySource } from '../src/uiRecipes.ts';
import { singleFile } from './ui/singleFile.ts';
import { components } from '../src/registry.ts';

// Compile the exact files served to shadcn users, including their relative imports.
await mkdir('dist/examples', { recursive: true });
for (const { name, content } of components) {
  await writeFile('dist/examples/' + name + '.tsx', content);
}
// Present the same sources in one folder for copying into a React project.
const uiFiles = {};
for (const path of [...uiSources, ...pageSources]) {
  const source = await readFile('demos/' + path, 'utf8');
  uiFiles[path.split('/').at(-1)] = displaySource(source);
}

await mkdir('dist/playgrounds', { recursive: true });
await writeFile('dist/playgrounds/ui-sources.json', JSON.stringify(uiFiles));

// Keep the downloadable variant and Copy all identical, including local styles.
await mkdir('dist/ui-registry', { recursive: true });
for (const { name, variants, description } of [...examples, ...pages]) {
  for (const variant of variants) for (const animated of [false, true]) {
    const id = itemId(name, variant, animated);
    const content = singleFile(snippet(name, variant, animated), uiFiles);
    await writeFile('dist/ui-registry/' + id + '.json', JSON.stringify({
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: id, type: 'registry:component', title: name + ' · ' + variant + (animated ? ' · Animated' : ''), description,
      dependencies: ['@usenavii/react@^0.34.1'], registryDependencies: ['avatar'],
      files: [{ path: 'components/' + id + '.tsx', type: 'registry:component', content }],
    }));
  }
}

await build({
  loader: { '.ttf': 'dataurl' },
  entryPoints: [
    'demos/inApp.tsx', 'demos/ui.tsx', 'demos/uiHome.tsx', 'demos/workspace.tsx', 'demos/galleries.js', 'demos/studio.js', 'demos/peoplePicker.tsx', 'demos/mockUsers.ts',
    'demos/framer.js',
    'demos/filament.js',
    'demos/lovable-v0.js',
    'demos/million.js', 'demos/shadcn.tsx', 'demos/makerkit.jsx', 'demos/nextjs.tsx', 'demos/supabase.tsx',
    'demos/better-auth.tsx', 'demos/nuxt-ui.ts',
    'demos/laravel.tsx', 'demos/clerk.tsx', 'demos/appwrite.tsx'],
  alias: { '@/components/ui/avatar': './demos/avatar.tsx' },
  outdir: 'dist/playgrounds',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  define: {

    PICKER_SOURCE: JSON.stringify(await readFile('demos/people-picker/PeoplePicker.tsx', 'utf8')),
    PICKER_CSS: JSON.stringify(await readFile('demos/people-picker/PeoplePicker.css', 'utf8')),
    __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false', 'process.env.NODE_ENV': '"production"' },
});

// Keep redistributed typeface and Three.js notices with their compiled assets.
const notices = [
  ['ui.css', ['demos/million/changaone-OFL.txt']],
  ['uiHome.css', ['demos/million/changaone-OFL.txt']],
  ['million.css', ['demos/million/changaone-OFL.txt', 'demos/million/nunito-OFL.txt']],
  ['million.js', ['node_modules/three/LICENSE']],
];
for (const [asset, files] of notices) {
  const licenses = await Promise.all(files.map(file => readFile(file, 'utf8')));
  await appendFile('dist/playgrounds/' + asset, '\n/*!\n' + licenses.join('\n') + '\n*/\n');
}
