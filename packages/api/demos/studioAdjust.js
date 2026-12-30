import './studioAdjust.css';

const controls = [
  ['hueShift', 'Hue', -30, 30, 1, 0, '°'],
  ['bodyScale', 'Body size', 0.92, 1.08, 0.01, 1, '%'],
  ['eyeGapShift', 'Eye spacing', -2, 2, 0.1, 0, ''],
  ['mouthCurveScale', 'Mouth width', 0.85, 1.15, 0.01, 1, '%'],
  ['antennaTilt', 'Antenna tilt', -8, 8, 1, 0, '°'],
];

function icon(key, high) {
  const d = high ? 7 : 3;
  const art = {
    hueShift: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/>',
    bodyScale: `<circle cx="12" cy="12" r="${high ? 10 : 7}"/><path d="M10 11v1m4-1v1m-4 2q2 2 4 0"/>`,
    eyeGapShift: `<g fill="currentColor"><circle cx="${12 - d}" cy="12" r="2.3"/><circle cx="${12 + d}" cy="12" r="2.3"/></g>`,
    mouthCurveScale: `<path d="M${10 - d} 10q${d + 2} 9 ${2 * d + 4} 0"/>`,
    antennaTilt: `<path d="M4 21q8-8 16 0M12 17L${high ? 17 : 7} 7"/><circle cx="${high ? 18 : 6}" cy="5" r="2.5"/>`,
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${art[key]}</svg>`;
}

export function mountAdjustments(panel, { change, preview, chooseAntenna }) {
  panel.innerHTML = controls
    .map(
      ([key, name, min, max, step, initial]) => `
    <div class="tune" data-control="${key}">
      <div class="readout"><label for="f-${key}">${name}</label>
        <button class="restore" aria-label="Reset ${name}" title="Reset ${name}"><span></span>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/></svg>
        </button>
        ${key === 'antennaTilt' ? '<button class="pick">Choose antenna →</button>' : ''}
      </div>
      <div class="rail">
        <button class="less" aria-label="Decrease ${name}">${icon(key, false)}</button>
        <input type="range" id="f-${key}" min="${min}" max="${max}" step="${step}" value="${initial}">
        <button class="more-value" aria-label="Increase ${name}">${icon(key, true)}</button>
      </div>
    </div>`,
    )
    .join('');
  panel.querySelector('.pick').onclick = chooseAntenna;
  const sync = controls.map(([key, name, min, max, step, initial, unit]) => {
    const input = panel.querySelector('#f-' + key);
    const row = input.closest('.tune');
    const reset = row.querySelector('.restore');
    const less = row.querySelector('.less');
    const more = row.querySelector('.more-value');
    function paint() {
      const value = input.valueAsNumber;
      const text = (unit === '%' ? Math.round(value * 100) : value) + unit;
      reset.querySelector('span').textContent = text;
      reset.disabled = input.disabled || value === initial;
      less.disabled = input.disabled || value === min;
      more.disabled = input.disabled || value === max;
      input.setAttribute('aria-valuetext', text);
      input.style.setProperty('--progress', ((value - min) / (max - min)) * 100 + '%');
    }
    const diff = () => ({ job: '', [key]: input.valueAsNumber });
    // Drag previews the image and code. Commit once on release so Undo restores the previous setting.
    input.oninput = () => {
      paint();
      preview(diff());
    };
    input.onchange = () => change(diff());
    less.onclick = () => {
      input.stepDown();
      change(diff());
    };
    more.onclick = () => {
      input.stepUp();
      change(diff());
    };
    reset.onclick = () => {
      change({ job: '', [key]: initial });
      input.focus({ preventScroll: true });
    };
    return (state) => {
      input.value = state.job ? initial : (state[key] ?? initial);
      if (key === 'antennaTilt') {
        input.disabled = Boolean(state.job) || state.antenna === 'none';
        reset.hidden = input.disabled;
        row.querySelector('.pick').hidden = !input.disabled;
      }
      paint();
    };
  });
  return (state, color) => {
    panel.style.setProperty('--tone', color);
    for (const update of sync) update(state);
  };
}
