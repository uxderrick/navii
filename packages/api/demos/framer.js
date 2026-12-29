import './framer.css';

// Only the fixed template is inserted as HTML. User edits are plain text.
document.getElementById('playground').innerHTML = `
<section id="nv-team" aria-labelledby="nv-team-title">

<div class="nt-row">
  <h2 id="nv-team-title">Your team</h2>
  <button type="button" class="nt-reset">Reset team</button>
</div>
<p>Edit a name or job, or shuffle a mascot.</p>
<div class="nt-grid"></div>
<template>
  <div class="nt-person">
    <div class="nt-art">
      <img width="160" height="160" alt="">
      <button type="button" class="nt-next" title="Next mascot">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 7h3c5 0 6 10 12 10h3m-3-3 3 3-3 3M3 17h3q2 0 3.5-2.5M14 9.5Q16 7 18 7h3m-3-3 3 3-3 3"/>
        </svg>
      </button>
    </div>
    <div class="nt-fields">
      <input maxlength="32" placeholder="Name" autocomplete="off">
      <input maxlength="48" placeholder="Job title" autocomplete="off">
    </div>
  </div>
</template>
<p class="nt-note">Independent example for Framer. No official affiliation.</p>
<div class="nt-export">
  <h2>Add Navii to Framer</h2>
  <p>Paste the code into NaviiTeam.tsx. Insert the component on the canvas. In the Size panel, set Width to Fill for a horizontal team on desktop.</p>
  <button type="button" class="nt-copy">Copy Framer code</button>
</div>
<p role="status"></p>
<textarea hidden readonly aria-label="Framer component source" spellcheck="false"></textarea>

</section>
`;

const root = document.getElementById('nv-team');
const find = (selector) => root.querySelector(selector);
const output = find('textarea');
const status = find('[role=status]');
const samples = [
  ['Pip', 'Product designer', '#f0eaff'],
  ['Mochi', 'Illustrator', '#fff0ce'],
  ['Zig', 'Creative developer', '#ddf5ea'],
];
const ids = [
  'design-lead',
  'gallery-01',
  'team-card',
  'pitch-deck',
  'community',
  'growth-lead',
  'ops-lead',
  'founder-page',
  'product-lead',
];
const cards = samples.map(([, , color], i) => {
  const card = find('template').content.firstElementChild.cloneNode(true);
  const [name, job] = card.querySelectorAll('input');
  const img = card.querySelector('img');
  const next = card.querySelector('button');
  card.querySelector('.nt-art').style.background = color;
  name.setAttribute('aria-label', 'Name ' + (i + 1));
  job.setAttribute('aria-label', 'Job ' + (i + 1));
  next.setAttribute('aria-label', 'Next mascot for person ' + (i + 1));
  const choose = (id) => {
    card.dataset.id = id;
    img.src = '/avatar/' + id + '?size=160';
    img.alt = 'Mascot ' + (ids.indexOf(id) + 1);
  };
  next.onclick = () => {
    const used = cards.map((c) => c.card.dataset.id);
    let index = ids.indexOf(card.dataset.id);
    do {
      index = (index + 1) % ids.length;
    } while (used.includes(ids[index]));
    choose(ids[index]);
    update();
    status.textContent = img.alt + ' selected for person ' + (i + 1) + '.';
  };
  card.oninput = update;
  find('.nt-grid').append(card);
  return { card, name, job, choose };
});
function update() {
  output.hidden = true;
  status.textContent = '';
  const defaults = {};
  cards.forEach(({ card, name, job }, i) => {
    defaults['name' + (i + 1)] = name.value;
    defaults['job' + (i + 1)] = job.value;
    defaults['avatar' + (i + 1)] = card.dataset.id;
  });
  output.value = `import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

const defaults = ${JSON.stringify(defaults, null, 4).replace(/</g, '\\u003c')}
const colors = ${JSON.stringify(samples.map((s) => s[2]))}
const avatars = ${JSON.stringify(ids)}
type Props = Partial<typeof defaults> & { style?: React.CSSProperties }

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 900
 */
export default function NaviiTeam(props: Props) {
    const data: Record<string,string> = { ...defaults }
    for (const key of Object.keys(defaults)) {
        const value = props[key as keyof typeof defaults]
        if (typeof value === "string") data[key] = value
    }
    return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))", gap: 16, width: "100%", ...props.style }}>
            {[1,2,3].map(i => (
                <div key={i} style={{ padding: 8, border: "1px solid #e5e2e7", borderRadius: 20, background: "white", overflowWrap: "anywhere", fontFamily: "Inter, sans-serif" }}>
                    <div style={{ display: "grid", placeItems: "center", height: 208, borderRadius: 13, background: colors[i-1] }}>
                        <img alt="" width={160} height={160} style={{maxWidth: "100%", height: "auto"}} src={"https://api.navii.dev/avatar/" + encodeURIComponent(data["avatar"+i]) + "?size=160"} />
                    </div>
                    <div style={{ margin: "20px 14px 8px", color: "#211e29", fontSize: 20, fontWeight: 650 }}>{data["name"+i]}</div>
                    <div style={{ margin: "0 14px 16px", color: "#585461", fontSize: 16 }}>{data["job"+i]}</div>
                </div>
            ))}
        </div>
    )
}

addPropertyControls(NaviiTeam, {
${[1, 2, 3]
  .map(
    (i) => `    name${i}: { type: ControlType.String, title: "Name ${i}", defaultValue: defaults.name${i} },
    job${i}: { type: ControlType.String, title: "Job ${i}", defaultValue: defaults.job${i} },
    avatar${i}: { type: ControlType.Enum, title: "Mascot ${i}", options: avatars, defaultValue: defaults.avatar${i} },`,
  )
  .join('\n')}
})
`;
}
function reset() {
  cards.forEach(({ name, job, choose }, i) => {
    name.value = samples[i][0];
    job.value = samples[i][1];
    choose(ids[i]);
  });
  update();
}
find('.nt-reset').onclick = reset;
find('.nt-copy').onclick = async () => {
  const source = output.value;
  try {
    await navigator.clipboard.writeText(source);
    if (output.value === source) {
      output.hidden = true;
      status.textContent = 'Framer code copied.';
    }
  } catch {
    output.hidden = false;
    output.focus();
    output.select();
    status.textContent = 'Clipboard unavailable. Copy the selected code manually.';
  }
};
reset();
