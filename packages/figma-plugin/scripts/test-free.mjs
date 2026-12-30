import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the bundled plugin without opening a Figma document.
const read = name => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8');
const ui = read('ui.html');
assert.doesNotMatch(ui, /upgrade-modal|pro-pill|usage-chip|Unlock with Pro|license-verify/);
for (const id of ['profession', 'brand-hex-apply', 'pack-grid', 'save-mascot-submit']) assert.ok(ui.includes('id="' + id + '"'));
const storage = new Map([['navii.presets', [{ id: 'previous' }]]]);
const nodes = [];
const urls = [];
const figma = {
  showUI() {}, notify() {}, ui: { postMessage() {} },
  currentPage: { selection: [] }, viewport: { center: { x: 0, y: 0 } },
  clientStorage: {
    getAsync: async key => storage.get(key),
    setAsync: async (key, value) => storage.set(key, value),
  },
  createNodeFromSvg(svg) {
    nodes.push(svg);
    return { width: 96, height: 96, setPluginData(key, value) { if (key === 'naviiUrl') urls.push(value); } };
  },
};
runInNewContext(read('code.js'), { figma, __html__: ui });
for (let i = 0; i < 12; i++) {
  await figma.ui.onmessage({ type: 'insert', seed: String(i), options: { packs: ['professions'] } });
}
assert.equal(nodes.length, 12);
assert.ok(nodes.every(svg => svg.includes('data-profession=')));
for (const job of ['pilot', 'teacher', 'accountant', 'lawyer', 'delivery-rider']) {
  await figma.ui.onmessage({ type: 'insert', seed: 'Aria', options: { packs: ['professions'], job } });
  assert.ok(nodes.at(-1).includes('data-profession="' + job + '"'));
  assert.equal(new URL(urls.at(-1)).searchParams.get('job'), job);
}
await figma.ui.onmessage({ type: 'preset-save', preset: { id: 'new' } });
assert.equal(storage.get('navii.presets').map(p => p.id).join(','), 'new,previous');
assert.equal(storage.has('navii.usage'), false);

// The preview can only create a passive image, even for markup containing its own styles.
const { setSvgPreview } = await import('../src/preview.ts');
const preview = {
  ownerDocument: { createElement: tag => ({ tag }) },
  replaceChildren(...children) { this.children = children; },
};
for (const svg of [nodes[0], '<svg><title>Anne &amp; Jo #1</title><style>g{fill:#abc}</style></svg>']) {
  setSvgPreview(preview, svg);
  assert.deepEqual(preview.children, [{
    tag: 'img', alt: '', draggable: false,
    src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
  }]);
}
