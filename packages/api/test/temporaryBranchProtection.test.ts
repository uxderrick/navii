import { expect, it } from 'vitest';

it('temporary branch protection check — fail only on Node 22', () => {
  expect(process.versions.node.split('.')[0], 'Intentional failure to verify main protection').not.toBe('22');
});
