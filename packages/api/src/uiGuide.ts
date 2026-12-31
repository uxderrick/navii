import { agentStack, crew } from './uiIdentity.js';
import { browseCards, backNav } from './uiNav.js';
import { copyButton } from './codeBlock.js';
import { site } from './registry.js';
import { escapeHtml } from './uiReference.js';
import { libraryPrompt } from './uiIndex.js';

function block(label:string, text:string) {
  return `<div data-code-block data-ui-copy><div class="code-toolbar"><strong>${label}</strong>${copyButton}</div><pre tabindex="0"><code>${escapeHtml(text)}</code></pre></div>`;
}

function setup() {
  return `<h1>Getting <span>started</span> ${crew}</h1>
  <p>Bring a working people picker into a React app. You own the source and can edit it alongside your components.</p>
  <h2>1. Check your project</h2>
  <p>Use React with TypeScript, Tailwind CSS and <a href="https://ui.shadcn.com/docs/installation">shadcn</a>. If your project has no components.json, run the setup once.</p>
  ${block('Terminal','npx shadcn@latest init')}
  <p>Check that your bundler and tsconfig resolve <code>@/</code> to your source folder. This example uses <code>@/components</code> and <code>@/components/ui</code> for the components and ui aliases in components.json.</p>
  <h2>2. Add People Picker</h2>
  ${block('Terminal', 'npx shadcn@latest add ' + site + '/r/ui/navii-people-picker-multiple.json')}
  <p>This adds the example, styles, sample people, shadcn Avatar and @usenavii/react. Review changes before replacing an existing file.</p>
  <h2>3. Render the example</h2>
  ${block('App.tsx',`import Picker from '@/components/navii-people-picker-multiple'

export default function App() {
  return <Picker />
}`)}
  <p>Start your app and search for Alex. Select a second person, then remove them with the keyboard. Replace the sample users with your own data and keep each ID unique.</p>
  <p>Prefer to paste the code? Use <strong>Copy all</strong> in the <a href="/ui/components/people-picker">People Picker preview</a>. Save the result as one TSX file. Install @usenavii/react and shadcn Avatar separately for this method.</p>
  <h2>4. Explore Navii UI</h2>
  ${browseCards()}
  <h2>License and feedback</h2>
  <p>Keep the copyright and permission notice with copies of the <a href="https://github.com/uxderrick/navii/blob/main/LICENSE">MIT-licensed code</a>. Check each linked Figma kit for its own usage terms.</p>
  <p><a href="https://github.com/uxderrick/navii/issues/new">Report an issue</a> with the example link, browser and steps to reproduce.</p>
  <h2>Changelog</h2><p><strong>v1.0 preview</strong> · 40 components, 20 page templates, responsive previews, shadcn installs and <a href="/ui/agents">agent tools</a>.</p>`;
}

function agents() {
  return `<h1>For <span>agents</span> ${agentStack}</h1>
  <p>Use all 40 components and 20 page templates with a coding agent that can read links. Paste this prompt into your chat, then describe what you want to build.</p>
  ${block('Full library prompt', libraryPrompt)}
  <h2>Install the skill</h2>
  <p>For future sessions, review <a href="/ui/SKILL.md">SKILL.md</a> and run the command for your agent from the project root in a Unix shell. It stops if the skill folder already exists.</p>
  ${[['Codex','agents'],['Claude Code','claude'],['Cursor','cursor']].map(([name, folder]) => {
    const path = '.' + folder + '/skills';
    return block(name!, `mkdir -p ${path} && mkdir ${path}/navii-ui && curl -fsSL ${site}/ui/SKILL.md -o ${path}/navii-ui/SKILL.md`);
  }).join('')}
  <p>Open a new session and ask your agent to use the navii-ui skill. For one component, choose its variant and open <a href="/ui/components/avatar?tab=for-agents">For agents</a>.</p>
  <h2>Library data</h2><p><a href="/ui/llms.txt">llms.txt</a> · <a href="/ui/registry.json">Registry, variants and props</a></p>`;
}

export function uiGuide(path:string) {
  return `<main class="ui-guide">${backNav('/ui', 'Navii UI')}
  ${path === '/ui/agents' ? agents() : setup()}</main>`;
}
