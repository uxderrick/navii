import { build } from 'esbuild';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { components } from '../src/registry.ts';

// Compile the exact files served to shadcn users, including their relative imports.
await mkdir('dist/examples', { recursive: true });
for (const { name, content } of components) {
  await writeFile('dist/examples/' + name + '.tsx', content);
}
await build({
  loader: { '.ttf': 'dataurl' },
  entryPoints: [
    'demos/galleries.js', 'demos/studio.js', 'demos/peoplePicker.tsx', 'demos/mockUsers.ts',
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
  ['css', ['demos/million/changaone-OFL.txt', 'demos/million/nunito-OFL.txt']],
  ['js', ['node_modules/three/LICENSE']],
];
for (const [extension, files] of notices) {
  const licenses = await Promise.all(files.map(file => readFile(file, 'utf8')));
  await appendFile('dist/playgrounds/million.' + extension, '\n/*!\n' + licenses.join('\n') + '\n*/\n');
}
