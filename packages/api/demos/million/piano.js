export function piano(hop) {
  const $ = (id) => document.getElementById(id),
    reduce = matchMedia('(prefers-reduced-motion: reduce)'),
    colors = ['#ff547b', '#ffcd29', '#7262fa', '#16cfa1', '#fffdf3'];
  const keys = 'asdfghjk',
    scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  let ctx,
    bus,
    sequence,
    muted = false;
  function output() {
    if (muted || !window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -15;
      limiter.ratio.value = 6;
      bus = ctx.createGain();
      bus.connect(limiter).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return bus;
  }
  function plink(out, n, t, pan = 0, level = 0.16, length = 0.56) {
    const c = out.context,
      f = 261.626 * 2 ** (n / 12),
      p = c.createStereoPanner();
    p.pan.value = pan;
    p.connect(out);
    for (const [h, vol, dur] of [
      [1, 1, length],
      [2, 0.27, length * 0.52],
      [3.005, 0.105, length * 0.28],
      [4.2, 0.05, 0.06],
    ]) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.frequency.setValueAtTime(f * h * 0.89, t);
      o.frequency.exponentialRampToValueAtTime(f * h, t + 0.024);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level * vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.00001, t + dur);
      o.connect(g).connect(p);
      o.start(t);
      o.stop(t + dur + 0.01);
    }
  }
  function music(out, t, party) {
    if (!party) {
      scale.forEach((n, i) => plink(out, n, t + i * 0.102, i * 0.15 - 0.75, 0.135, i === 10 ? 0.62 : 0.38));
      return;
    }
    const c = out.context,
      noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.32), c.sampleRate);
    const a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() - 0.5) * 0.18 * Math.exp((-7 * i) / a.length);
    const pop = c.createBufferSource();
    pop.buffer = noise;
    pop.connect(out);
    pop.start(t);
    [0, 7, 12, 16, 19, 24, 21, 19].forEach((n, i) =>
      plink(out, n, t + i * 0.115, i % 2 ? 0.35 : -0.35, 0.14, 0.7),
    );
    [0, 7, 16, 24].forEach((n, i) => plink(out, n, t + 1.04 + i * 0.033, (i - 1.5) * 0.32, 0.12, 1.6));
  }
  function hush() {
    if (!sequence) return;
    sequence.gain.setTargetAtTime(0, ctx.currentTime, 0.006);
    sequence = null;
  }
  $('mute').onclick = () => {
    muted = !muted;
    hush();
    if (bus) bus.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.005);
    $('mute').setAttribute('aria-pressed', String(muted));
    $('mute').title = muted ? 'Turn sound on' : 'Mute sound';
    if (!muted && output()) plink(bus, 12, ctx.currentTime + 0.02);
  };
  function play(d, n = Number(d.dataset.note)) {
    hop(d, 0);
    const out = output();
    if (out) plink(out, n, ctx.currentTime, (Number(d.dataset.x) - 0.5) * 1.2);
    const label = document.createElement('strong');
    label.textContent = ['C', 'D', 'E', 'G', 'A'][scale.indexOf(n) % 5];
    label.style.left = Math.max(24, Math.min(innerWidth - 24, Number(d.dataset.x) * innerWidth)) + 'px';
    label.style.top = Math.min(innerHeight - 80, d.getBoundingClientRect().top + 10) + 'px';
    $('bits').append(label);
    label.animate([{ opacity: 1 }, { opacity: 0, translate: reduce.matches ? '0' : '0 -56px' }], {
      duration: 720,
    }).onfinish = () => label.remove();
  }
  const held = new Map();
  function touch(e) {
    const d = document.elementFromPoint(e.clientX, e.clientY)?.closest('#crowd button');
    if (!d || held.get(e.pointerId) === d) return;
    held.set(e.pointerId, d);
    play(d);
  }
  $('crowd').addEventListener('pointerdown', (e) => {
    if (e.button === 0) touch(e);
  });
  window.addEventListener('pointermove', (e) => {
    if (held.has(e.pointerId)) touch(e);
  });
  for (const name of ['pointerup', 'pointercancel'])
    window.addEventListener(name, (e) => held.delete(e.pointerId));
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.key.length !== 1 || e.metaKey || e.altKey || e.ctrlKey || $('about').open) return;
    const i = keys.indexOf(e.key.toLowerCase());
    if (i < 0) return;
    const group = [...$('crowd').children];

    play(group[i], scale[i]);
  });
  function waveNow(party = false) {
    hush();
    const out = output();
    if (out) {
      sequence = ctx.createGain();
      sequence.connect(out);
      music(sequence, ctx.currentTime, party);
    }
    if (party && !reduce.matches) confetti();
    for (const d of $('crowd').children) hop(d, Number(d.dataset.i) * 145);
  }
  $('wave').onclick = () => waveNow(document.body.classList.contains('party'));
  $('info').onclick = () => $('about').showModal();
  function confetti() {
    for (let i = 0; i < 155; i++) {
      let p = document.createElement('i');
      $('bits').append(p);
      p.style.cssText = `background:${colors[i % 5]};left:${i % 2 ? 97 : 3}%;top:88%;width:9px;height:17px;border-radius:2px`;
      let dx = (i % 2 ? -1 : 1) * Math.random() * innerWidth,
        vy = innerHeight * (2.5 + Math.random() * 2);
      p.animate(
        Array.from({ length: 41 }, (_, j) => {
          let t = j / 40;
          return {
            transform: `translate(${dx * t}px,${vy * t * (t - 1) + t * innerHeight * 0.23}px) rotate(${i * 9 * t}deg) rotateY(${720 * t}deg)`,
          };
        }),
        { duration: 2400 + Math.random() * 1400, delay: i * 4, fill: 'both' },
      ).onfinish = () => p.remove();
    }
  }
  return { play, keys, scale };
}
