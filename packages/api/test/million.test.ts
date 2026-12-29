import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { readCount } from '../demos/million/count.js';

describe('million countdown', () => {
  it('ships a live-only page with an SVG link and no preview controls', async () => {
    const response = await createApp().request('/million');
    expect(response.status).toBe(200);
    const page = await response.text();
    expect(page).toContain('/playgrounds/million.js');
    expect(page).toMatch(/href="https:\/\/navii.dev\/docs\/quickstart"[^>]*>\s*Try Navii\s*<svg/);
    expect(page).not.toMatch(/Preview 1M|Back to count|805,392|194,608|simulated|id="toggle"/i);
  });

  it('selects the right counter, including zero and values beyond the target', () => {
    const updated = Date.now();
    for (const value of [0, 467_000, 999_999, 1_000_000, 1_234_567]) {
      const metrics = [['npm downloads', 2], ['Avatars served', value]];
      expect(readCount({ updated, metrics }, updated)).toEqual({ updated, value });
    }
  });

  it('rejects expired, malformed and future totals', () => {
    const updated = Date.now();
    const valid = { updated, metrics: [['Avatars served', 5]] };
    expect(readCount(valid, updated + 86_400_000)).toBeUndefined();
    expect(readCount(valid, updated - 600_000)).toBeUndefined();
    for (const value of [null, -1, 4.5, '1000000', Infinity]) {
      expect(readCount({ updated, metrics: [['Avatars served', value]] }, updated)).toBeUndefined();
    }
    expect(readCount(null, updated)).toBeUndefined();
  });
});
