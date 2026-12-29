import * as T from 'three';
import shapes from './band.json';
import { piano } from './piano.js';
const $ = (id) => document.getElementById(id),
  reduce = matchMedia('(prefers-reduced-motion: reduce)');
export function createStage() {
  const { play, keys, scale } = piano(hop);
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(0, 1, 1, 0, 1, 5000);
  cam.position.z = 2100;
  const canvas = $('stage');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  const renderer = gl ? new T.WebGLRenderer({ canvas, context: gl }) : null;
  canvas.addEventListener('webglcontextlost', () => document.body.classList.remove('ready'));
  canvas.addEventListener('webglcontextrestored', layout);
  const [data, parts] = shapes;
  const meshData = {},
    mats = {};
  for (const [key, [v, f]] of Object.entries(data)) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setIndex(f);
    g.computeVertexNormals();
    g.computeBoundingBox();
    meshData[key] = g;
  }
  function material(hex) {
    if (mats[hex]) return mats[hex];
    return (mats[hex] = new T.ShaderMaterial({
      uniforms: { base: { value: new T.Color('#' + hex).convertLinearToSRGB() } },
      vertexShader: `
 varying vec3 vN;varying vec3 pos;
 void main(){pos=position;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 vN;varying vec3 pos;uniform vec3 base;
 void main(){
 vec3 n=normalize(vN);
 float key=dot(n,normalize(vec3(-.55,.9,.65)));
 float edge=pow(1.-clamp(n.z,0.,1.),3.);
 float spec=max(0.,dot(n,normalize(vec3(-.42,.58,.8))));
 float glint=pow(spec,68.)*.77+pow(spec,9.)*.19;
 float rim=pow(max(0.,dot(n,normalize(vec3(.85,.56,-.33)))),4.);
 vec3 c=mix(base*vec3(.67,.47,.77)+vec3(.086,.026,.085),base*.975,smoothstep(-.8,.54,key));
 c+=vec3(.075,.05,.02)*max(0.,n.y)+glint*.83+rim*vec3(1.,.79,.58)*.74;
 c+=edge*vec3(.32,.21,.26)+.11*max(0.,-n.y)*vec3(1.,.3,.05);
 gl_FragColor=vec4(c,1.);}`,
    }));
  }
  function group(parent = scene) {
    const g = new T.Group();
    parent.add(g);
    return g;
  }
  function shape(parent, key, col, x, y, z, w = 1, h = 1, d = 1, r = 0) {
    const o = new T.Mesh(meshData[key], material(col));
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.z = r;
    parent.add(o);
    return o;
  }
  const band = Array.from(keys, (k, i) => {
    const anchor = group(),
      body = group(anchor),
      key = document.createElement('button');
    key.innerHTML = '<span>' + k.toUpperCase() + '</span>';
    key.dataset.i = i;
    key.dataset.note = scale[i];
    key.setAttribute(
      'aria-label',
      'Play ' + ['C', 'D', 'E', 'G', 'A', 'C', 'D', 'E'][i] + ' (' + k.toUpperCase() + ')',
    );
    key.onclick = (e) => {
      if (!e.detail) play(key);
    };
    $('crowd').append(key);
    const pad = shape(anchor, 'squish', 'fff5e7', 0, -1.28, -0.72, 1.22, 0.27, 1.05);
    pad.rotation.x = 0.14;
    const sole = shape(anchor, 'squish', '9568cf', 0, -1.42, -0.73, 1.21, 0.24, 1.04);
    sole.rotation.x = 0.14;
    const shadow = shape(anchor, 'ball', 'bd99b9', 0, -1.07, -0.21, 0.84, 0.066, 0.19);
    shadow.material = new T.MeshBasicMaterial({ color: 0x976d99, transparent: true, opacity: 0.36 });
    return { anchor, body, key, shadow, pad, sole, arms: [], eyes: [], start: -9999 };
  });
  for (const [i, name, ...v] of parts) {
    const a = band[i],
      o = shape(a.body, ...v);
    if (name === 'body') {
      a.height = o.scale.y;
      a.sole.material = o.material;
    }
    if (name === 'arm') a.arms.push(o);
    if (['glint', 'eye', 'white'].includes(name)) a.eyes.push([o, o.scale.y, o.position.y]);
  }
  const clouds = [],
    stars = [];
  for (let j = 0; j < 6; j++) {
    const g = group();
    clouds.push(g);
    for (const [x, y, r] of [
      [-1.22, 0, 0.64],
      [1.18, 0, 0.59],
      [-0.14, 0.23, 1],
      [0.62, -0.11, 0.69],
      [-0.62, -0.2, 0.63],
    ])
      shape(g, 'ball', 'fff6ff', x, y, -4 + 2 * y, r, r * 0.91, r);
  }
  for (let i = 0; i < 16; i++) {
    const g = group();
    stars.push(g);
    for (let a = 0; a < 5; a++)
      shape(
        g,
        'ball',
        i % 3 ? 'ffbf13' : 'ff6689',
        Math.sin(a * 1.257) * 0.43,
        Math.cos(a * 1.257) * 0.43,
        0,
        0.38,
        0.67,
        0.39,
        -a * 1.257,
      );
    shape(g, 'ball', i % 3 ? 'ffbf13' : 'ff6689', 0, 0, 0.06, 0.62, 0.61, 0.47);
  }
  for (let i = 0; i < 96; i++) {
    const dot = document.createElement('i');
    dot.style.cssText =
      'left:' +
      ((i * 71.39) % 100) +
      '%;top:' +
      ((i * i * 11.73) % 93) +
      '%;width:' +
      (1 + (i % 4)) +
      'px;aspect-ratio:1;opacity:' +
      ((i % 7) / 10 + 0.23);
    $('sky').append(dot);
  }
  const nums = group();
  function layout() {
    const W = $('world').clientWidth,
      H = $('world').clientHeight;
    const small = matchMedia('(max-width:680px),(max-aspect-ratio:1/1)').matches;
    renderer?.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer?.setSize(W, H);
    cam.right = W;
    cam.top = H;
    cam.updateProjectionMatrix();
    const party = document.body.classList.contains('party');
    nums.clear();
    let u = 0;
    for (const ch of $('digits').textContent) {
      const box = meshData['num' + ch].boundingBox;
      const m = shape(nums, 'num' + ch, party ? 'ffbf15' : 'fff2bd', u - box.min.x, 0, 0);
      m.rotation.y = -0.095;
      const trim = shape(nums, 'num' + ch, party ? 'ec6212' : 'ae4c96', m.position.x + 0.006, -0.042, -0.061);
      trim.rotation.y = m.rotation.y;
      u += box.max.x - box.min.x + 0.025;
    }
    const rect = $('digits').getBoundingClientRect();
    const bounds = new T.Box3();
    nums.children.forEach((o) => bounds.union(o.geometry.boundingBox.clone().translate(o.position)));
    const size = bounds.getSize(new T.Vector3()),
      ctr = bounds.getCenter(new T.Vector3());
    const zoom =
      nums.children.length === 0
        ? 1
        : Math.min((W * (small ? 0.92 : 0.665)) / size.x, (rect.height * 0.86) / size.y);
    nums.scale.setScalar(zoom);
    nums.rotation.x = 0.19;
    nums.position.set(W / 2 - ctr.x * zoom, H - rect.top - scrollY - rect.height * 0.52 - ctr.y * zoom, 0);
    const cols = small ? 4 : 8;
    // Reserve room for key labels and the wave button below the last row.
    const rowGap = H * 0.209;
    const waveTop = H - $('wave').offsetTop;
    const label = small ? 29 : Math.min(49, Math.max(35, H * 0.043 + 5));
    const lowerRow = H * (small ? 0.226 : 0.289);
    const unit = Math.min(
      (W * 0.965) / (cols * 2.56),
      small ? (rowGap - label - 5) / 3.18 : H * 0.0777,
      (lowerRow - waveTop - label - 7) / 1.59,
    );
    const step = unit * 2.56;
    band.forEach((a, i) => {
      const x = W / 2 + ((i % cols) - (cols - 1) / 2) * step,
        y = lowerRow + (small && i < 4 ? rowGap : 0);
      a.anchor.position.set(x, y, 0);
      a.anchor.scale.setScalar(unit);
      a.key.dataset.x = x / W;
      const bottom = y - 1.59 * unit - label;
      Object.assign(a.key.style, {
        left: x - step / 2 + 'px',
        width: step + 'px',
        bottom: bottom + 'px',
        height: y + 1.59 * unit - bottom + 'px',
      });
    });
    clouds.forEach((g, i) => {
      const j = i >> 1;
      g.position.set(
        i % 2 ? W * 0.979 : W * 0.018,
        H * [0.78, 0.52, 0.119][j] + (i % 2 ? H * 0.036 : 0),
        -600,
      );
      if (small && j === 0) g.position.y = H * 0.845;
      g.scale.setScalar(Math.min(W, H) * [0.087, 0.065, 0.11][j] * (small ? 0.66 : 1));
    });
    stars.forEach((g, i) => {
      let [x, y, r] = [
        [0.185, 0.8, 23],
        [0.89, 0.617, 27],
        [0.264, 0.526, 15],
        [0.735, 0.866, 14],
        [0.12, 0.425, 10],
        [0.744, 0.48, 9],
        [0.296, 0.901, 9],
        [0.92, 0.86, 9],
        [0.069, 0.642, 14],
        [0.173, 0.577, 11],
        [0.815, 0.56, 13],
        [0.673, 0.535, 9],
        [0.05, 0.91, 10],
        [0.933, 0.41, 13],
        [0.45, 0.936, 8],
        [0.588, 0.92, 9],
      ][i];
      if (small) {
        x = i % 2 ? 0.93 : 0.065;
        y = 0.566 + (i % 6) * 0.059;
        g.visible = i < 6;
      } else g.visible = i !== 12 && i !== 7;
      g.position.set(x * W, H * y, -350);
      g.scale.setScalar(r * Math.min(1, W / 950));
      g.rotation.z = i * 1.54;
    });
    render(performance.now());
    document.body.classList.toggle('ready', !!gl && !gl.isContextLost());
  }
  function hop(d, delay) {
    const a = band[Number(d.dataset.i)];
    a.start = performance.now() + delay;
  }
  let px = 0,
    py = 0;
  window.addEventListener('pointermove', (e) => {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  });
  function render(now) {
    const t = reduce.matches ? 0 : now / 1000;
    band.forEach((a, i) => {
      const f = (now - a.start) / 570,
        on = f >= 0 && f <= 1,
        j = on && !reduce.matches ? Math.sin(f * Math.PI) : 0;
      const bob = 0.02 * Math.sin(t * 2.35 + i * 1.87);
      a.body.rotation.y =
        (3.5 - i) * 0.056 + Math.sin(t * 1.53 + i) * 0.058 + (reduce.matches ? 0 : px * 0.37);
      a.body.rotation.x = (reduce.matches ? 0 : py * 0.22) - j * 0.22;
      a.body.rotation.z = bob * 2.1 + j * (i % 2 ? -0.2 : 0.2);
      a.body.position.y = a.height - 1 + bob + 0.93 * j;
      a.body.scale.set(1 - 0.038 * j, 1 + 0.08 * j, 1);
      a.shadow.scale.x = 0.88 - 0.4 * j;
      a.key.classList.toggle('hit', on);
      a.arms.forEach((o, k) => {
        o.rotation.z = (k ? 1 : -1) * (0.43 + j * 1.8);
        o.position.y = -0.26 + 0.54 * j;
      });
      const blink = t && (t + i * 2.06) % 4.69 < 0.135 ? 0.08 : 1;
      for (const [o, h, y] of a.eyes) {
        o.scale.y = h * blink;
        o.position.y = 0.126 + (y - 0.126) * blink;
      }
    });
    stars.forEach((g, i) => (g.rotation.y = Math.sin(t * 1.4 + i) * 0.6));
    renderer?.render(scene, cam);
  }
  let last = 0;
  function frame(t) {
    if (
      t - last > (band.some((a) => t - a.start < 680) ? 32 : 65) &&
      (!reduce.matches || band.some((a) => t - a.start < 680))
    ) {
      render(t);
      last = t;
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', layout);
  layout();
  document.fonts.ready.then(layout);
  requestAnimationFrame(frame);
  return layout;
}
