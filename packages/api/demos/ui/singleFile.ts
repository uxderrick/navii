function declaration(source: string, pattern: RegExp) {
  const match = source.match(pattern);
  if (!match) throw new Error('Missing declaration for ' + pattern.source);
  return match[0];
}

// Include the imported modules and their styles, keeping the usage example first.
export function sourceTabs(example: string, files: Record<string, string>) {
  const result: Record<string, string> = { 'Example.tsx': example };
  function include(source: string) {
    for (const [, path] of source.matchAll(/^import .*?'\.\/(.+?)';/gm)) {
      const base = path!.replace(/\.js$/, '');
      const file = [base, base + '.tsx', base + '.ts'].find(key => files[key]);
      if (!file || result[file]) continue;
      result[file] = files[file]!;
      include(result[file]);
    }
  }
  include(example);
  return result;
}

// Compose a pasteable TSX file from the same local sources shown in the file tabs.
export function singleFile(example: string, files: Record<string, string>) {
  const picker = example.includes("from './PeoplePicker'");
  const source = files[picker ? 'PeoplePicker.tsx' : 'People.tsx']!;
  const moduleName = example.match(/from '\.\/(\w+)'/)?.[1];
  const extra = !picker && moduleName !== 'People' ? moduleName : undefined;
  const sources = extra?.endsWith('Page') ? sourceTabs(example, files) : {};
  const modules = Object.keys(sources).filter(file => file.endsWith('.tsx') &&
    !['Example.tsx', 'People.tsx', 'PeoplePicker.tsx', extra + '.tsx'].includes(file));
  const stylesheets = modules.map(file => file.replace('.tsx', '.css'));
  if (sources['PageBase.css']) stylesheets.push('PageBase.css');
  if (extra) stylesheets.push(extra + '.css');
  const css = files[picker ? 'PeoplePicker.css' : 'People.css']! + stylesheets.map(file => files[file]).join('\n');
  const imports = source.split('\n').filter(line => line.startsWith('import ') && !line.includes("'./"));
  if (!picker) imports.push("import { createContext, useEffect } from 'react';");
  const body = (text: string) => text.replace(/^(?:'use client';|import .*;)$/gm, '').trim();

  // The display components only use the picker’s shared motion, person and search definitions.
  const definitions = files['PeoplePicker.tsx']!;
  const shared = picker ? '' : [
    declaration(definitions, /^export const AvatarMotion = .*?^}/ms),
    declaration(definitions, /^export type Person = .*?^};/ms),
    declaration(definitions, /^export function filterPeople\(.*?^}/ms),
  ].join('\n\n');
  const sample = declaration(files['sample.ts']!, /^export const users.*?;$/ms);
  const demo = body(example).replace('export default function Example', 'function Demo');

  return `'use client';

${imports.join('\n')}

export default function Example() {
  return <><style>{styles}</style><Demo /></>;
}

${demo}

${[shared, body(source), ...modules.map(file => body(sources[file]!)), extra && body(files[extra + '.tsx']!), sample].filter(Boolean).join('\n\n')}

const styles = \`
${css.trim()}
\`;
`;
}
