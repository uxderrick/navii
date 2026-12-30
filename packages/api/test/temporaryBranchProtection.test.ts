import { expect, it } from 'vitest';

it('temporary branch protection check — fail only on Node 22', async () => {
  const major = process.versions.node.split('.')[0];
  // Let the other matrix jobs finish before GitHub cancels siblings on failure.
  if (major === '22') await new Promise(resolve => setTimeout(resolve, 45000));
  expect(major, 'Intentional failure to verify main protection').not.toBe('22');
}, 60000);
