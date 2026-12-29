import './lovable-v0.css';

// Only the fixed template is inserted as HTML. User edits are plain text.
document.getElementById('playground').innerHTML = `
<div id="review-kit">
  <section class="rk-preview" aria-labelledby="rk-title">
    <div class="rk-line">
      <h2 id="rk-title">Pick reviewers</h2>
      <button type="button" id="rk-reset">Reset</button>
    </div>
    <div id="rk-grid"></div>
    <div class="rk-line">
      <span id="rk-count" role="status"></span>
      <div id="rk-stack" aria-hidden="true"></div>
    </div>
  </section>
  <section aria-labelledby="rk-build">
    <h2 id="rk-build">Build a reviewer picker</h2>
    <p>Choose a starting team. The prompt includes your picks and both Navii components.</p>
    <textarea readonly id="rk-prompt" aria-label="App prompt" spellcheck="false"></textarea>
    <button type="button" id="rk-copy">
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="7" y="7" width="11" height="11" rx="2"/><path d="M4 13a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2"/></svg>
      Copy prompt
    </button>
    <span id="rk-feedback" role="status"></span>
    <div class="rk-links">
      <a id="rk-lovable" target="_blank" rel="noopener noreferrer">Open prompt in Lovable</a>
      <a id="rk-v0" target="_blank" rel="noopener noreferrer" href="https://v0.app/">Open v0</a>
    </div>
    <small>For v0, copy the prompt and paste it into a new chat.</small>
  </section>
</div>
`;

const root = document.getElementById('review-kit');
const get = (id) => root.querySelector('#rk-' + id);
const people = [
  ['ama', 'Ama', 'Design', '#ffe4c9'],
  ['kwame', 'Kwame', 'Engineering', '#d8edff'],
  ['esi', 'Esi', 'Product', '#f9daec'],
  ['kojo', 'Kojo', 'Research', '#dcf1d7'],
  ['afia', 'Afia', 'Content', '#e8dfff'],
  ['yaw', 'Yaw', 'Operations', '#ffedbd'],
].map(([id, name, role, tileBg]) => ({ id, name, role, avatar: { tileBg } }));
const initial = ['ama', 'esi', 'kojo'];
const prompt = get('prompt');
const feedback = get('feedback');
function portrait(person, size) {
  const image = document.createElement('img');
  image.src = '/avatar/' + person.id + '?size=160';
  image.alt = '';
  image.width = image.height = size;
  image.style.setProperty('--wash', person.avatar.tileBg);
  return image;
}
const buttons = people.map((person) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.member = person.id;
  const role = document.createElement('small');
  role.textContent = person.role;
  button.append(portrait(person, 104), person.name, role);
  button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    update();
  });
  get('grid').append(button);
  return button;
});
function update() {
  const selected = people.filter((_, i) => buttons[i].getAttribute('aria-pressed') === 'true');
  get('stack').replaceChildren(...selected.map((person) => portrait(person, 42)));
  get('count').textContent = selected.length ? selected.length + ' of 6 selected' : 'No reviewers selected';
  feedback.textContent = '';
  prompt.value = [
    'Build a React + TypeScript reviewer picker with shadcn/ui. Start with these selected IDs: ' +
      JSON.stringify(selected.map((p) => p.id)) +
      '.',
    'Install https://navii.dev/r/navii-avatar-group.json and its dependency https://navii.dev/r/navii-avatar.json via shadcn. Use the named exports NaviiAvatarGroup and NaviiAvatar from components/navii-avatar-group and components/navii-avatar. If registry installation fails, use the files[].content from both URLs, shadcn avatar and @usenavii/react@^0.32.0. Never substitute initials or stock photos.',
    'Use this fixed roster: ' + JSON.stringify(people),
    'Title the panel “Pick reviewers”. Render 3 columns (2 on phones) of rounded white toggle buttons on warm gray. Each shows <NaviiAvatar member={person} size={104} />, name and role. Keep role separate from job. Keep id and avatar unchanged. Show selected cards with a purple border and check. Use aria-pressed and visible keyboard focus.',
    'Store only selected IDs in local state. Toggle independently, including none. Derive selected members in roster order. Render the selected count and <NaviiAvatarGroup members={selected} size={42} /> below, or “No reviewers selected” when empty. Reset restores the starting IDs. No network submissions, invitations, backend or tracking.',
  ].join('\n\n');
  get('lovable').href = 'https://lovable.dev/#prompt=' + encodeURIComponent(prompt.value);
}
function reset() {
  buttons.forEach((button) =>
    button.setAttribute('aria-pressed', String(initial.includes(button.dataset.member))),
  );
  update();
}
get('reset').addEventListener('click', reset);
get('copy').addEventListener('click', async () => {
  const value = prompt.value;
  try {
    await navigator.clipboard.writeText(value);
    feedback.textContent =
      value === prompt.value ? 'Prompt copied.' : 'Selection changed. Copy again for the latest picks.';
  } catch {
    prompt.focus();
    prompt.select();
    feedback.textContent = 'Clipboard unavailable. Copy the selected prompt manually.';
  }
});
reset();
