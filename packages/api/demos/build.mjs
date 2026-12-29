import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { components } from '../src/registry.ts';

// Compile the exact files served to shadcn users, including their relative imports.
await mkdir('dist/examples', { recursive: true });
for (const { name, content } of components) {
  await writeFile('dist/examples/' + name + '.tsx', content);
}
await build({
  entryPoints: ['demos/shadcn.tsx', 'demos/makerkit.jsx', 'demos/nextjs.tsx', 'demos/supabase.tsx'],
  alias: { '@/components/ui/avatar': './demos/avatar.tsx' },
  outdir: 'dist/playgrounds',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
});
