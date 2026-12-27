import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the bundled plugin without opening a Figma document.
const read = name => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8');
const ui = read('ui.html');
assert.doesNotMatch(ui, /upgrade-modal|pro-pill|usage-chip|Unlock with Pro|license-verify/);
for (const id of ['brand-hex-apply', 'pack-grid', 'save-mascot-submit']) assert.ok(ui.includes('id="' + id + '"'));
const storage = new Map([['navii.presets', [{ id: 'previous' }]]]);
const nodes = [];
const figma = {
  showUI() {}, notify() {}, ui: { postMessage() {} },
  currentPage: { selection: [] }, viewport: { center: { x: 0, y: 0 } },
  clientStorage: {
    getAsync: async key => storage.get(key),
    setAsync: async (key, value) => storage.set(key, value),
  },
  createNodeFromSvg(svg) {
    nodes.push(svg);
    return { width: 96, height: 96, setPluginData() {} };
  },
};
runInNewContext(read('code.js'), { figma, __html__: ui });
for (let i = 0; i < 12; i++) {
  await figma.ui.onmessage({ type: 'insert', seed: String(i), options: { packs: ['professions'] } });
}
assert.equal(nodes.length, 12);
assert.ok(nodes.every(svg => svg.includes('data-profession=')));
await figma.ui.onmessage({ type: 'preset-save', preset: { id: 'new' } });
assert.equal(storage.get('navii.presets').map(p => p.id).join(','), 'new,previous');
assert.equal(storage.has('navii.usage'), false);
