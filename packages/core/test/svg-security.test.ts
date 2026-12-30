import { describe, expect, it } from 'vitest';
import { build, createAvatar, renderAvatar, renderAvatarInner, renderGroup, selectAvatar } from '../src/index.js';

describe('SVG attributes from JavaScript callers', () => {
  it.each([NaN, Infinity, -1, 0, '24" data-extra="yes' as unknown as number])(
    'uses safe default dimensions for invalid size %s', size => {
      expect(createAvatar('a', { size })).toContain('width="96" height="96"');
      expect(build({}, { size })).toContain('width="96" height="96"');
      expect(renderGroup(['a'], { size })).toContain('width="64" height="64"');
    },
  );

  it('preserves fractional sizes and escapes both accessible title contexts', () => {
    const svg = createAvatar('a', { size: 24.5, title: 'A "B" & <C>' });
    expect(svg).toContain('width="24.5" height="24.5"');
    expect(svg).toContain('aria-label="A &quot;B&quot; &amp; &lt;C&gt;"');
    expect(svg).toContain('<title>A &quot;B&quot; &amp; &lt;C&gt;</title>');
  });

  it('rejects markup in palette fields before rendering parts or workspace glyphs', () => {
    const spec = selectAvatar('a');
    const palette = { ...spec.palette, ink: 'red" data-extra="yes' };
    expect(() => build({}, { palette })).toThrow(/palette/);
    expect(() => renderAvatarInner({ ...spec, palette, renderMode: 'workspace-glyph' })).toThrow(/palette/);
  });

  it('rejects nonnumeric transforms and escapes the pack background', () => {
    const spec = selectAvatar('a');
    expect(() => build({ bodyScale: 'large' as unknown as number })).toThrow(/bodyScale/);
    const svg = renderAvatar({ ...spec, bgColor: 'red" data-extra="yes' });
    expect(svg).toContain('fill="red&quot; data-extra=&quot;yes"');
  });
});
