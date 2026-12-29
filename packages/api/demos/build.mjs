import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { components } from '../src/registry.ts';

// Compile the exact files served to shadcn users, including their relative imports.
await mkdir('dist/examples', { recursive: true });
for (const { name, content } of components) {
  await writeFile('dist/examples/' + name + '.tsx', content);
}
await build({
  entryPoints: ['demos/shadcn.tsx', 'demos/makerkit.jsx', 'demos/nextjs.tsx', 'demos/supabase.tsx',
    'demos/better-auth.tsx', 'demos/nuxt-ui.ts',
    'demos/laravel.tsx', 'demos/clerk.tsx', 'demos/appwrite.tsx'],
  alias: { '@/components/ui/avatar': './demos/avatar.tsx' },
  outdir: 'dist/playgrounds',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  define: { __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false', 'process.env.NODE_ENV': '"production"' },
});
