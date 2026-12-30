import { readFile } from 'node:fs/promises';
import { codeBlock } from './docs.js';

const kits = [
  { name: 'React', file: 'member-avatar.tsx', page: 'edit.tsx', lang: 'tsx' },
  { name: 'Vue', file: 'MemberAvatar.vue', page: 'Edit.vue', lang: 'vue' },
  { name: 'Svelte', file: 'MemberAvatar.svelte', page: 'Edit.svelte', lang: 'svelte' },
] as const;

function source(file: string) {
  return readFile(new URL(`../public/laravel/${file}.txt`, import.meta.url), 'utf8');
}

export async function laravelTeamsHtml(selection?: string) {
  const kit = kits.find(item => item.name.toLowerCase() === selection) ?? kits[0];
  const importLine = kit.name === 'React'
    ? "import { MemberAvatar } from './member-avatar';"
    : `import MemberAvatar from './${kit.file}';`;
  const row = kit.name === 'Vue' ? '<MemberAvatar :member="member" />' : '<MemberAvatar member={member} />';
  return `<section class="guide" id="install">
    <h2>Team member avatars</h2>
    <nav class="choices" aria-label="Laravel starter kit">
      ${kits.map(item => `<a class="pill outline" href="/laravel?kit=${item.name.toLowerCase()}#install"${item === kit ? ' aria-current="page"' : ''}>${item.name}</a>`).join('')}
    </nav>
    <p>In the ${kit.name} Teams starter kit, keep saved photos and generate a portrait from the member ID when a photo is missing or broken. Everything runs in your app. No member data goes to Navii.</p>
    <h3>Install the generator</h3>
    ${await codeBlock('npm install --save-exact @usenavii/core@0.34.1', 'bash')}
    <p>Add these two files in <code>resources/js/pages/teams/</code> beside <code>${kit.page}</code>. The generator loads on the first fallback. If it fails, initials stay visible.</p>
    <h3>member-image.ts</h3>
    ${await codeBlock(await source('member-image.ts'), 'ts')}
    <h3>${kit.file}</h3>
    ${await codeBlock(await source(kit.file), kit.lang)}
    <h3>Update ${kit.page}</h3>
    <p>Add this import${kit.name === 'React' ? '' : ' inside the script block'}.</p>
    ${await codeBlock(importLine, 'ts')}
    <p>In <code>data-test="member-row"</code>, replace only the avatar block. Keep the list key, name, role and menu.</p>
    ${await codeBlock(row, kit.lang)}
    <p>Remove unused avatar and initials imports and any unused initials hook. Run <code>npm run build</code> and open Team settings. Rename a member to check that their portrait stays the same.</p>
    <p>Fortify doesn’t include photo storage. If your app supplies <code>member.avatar</code>, a working photo takes priority.</p>
    <h3>Restore initials</h3>
    <p>Revert the changes in <code>${kit.page}</code> and remove the two files you added. Uninstall <code>@usenavii/core</code> if nothing else uses it, then rebuild. Member records stay unchanged.</p>
  </section>`;
}
