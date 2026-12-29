// Match the collector's UTC snapshot lifetime. Allow small device clock differences.
export function readCount(snapshot, now) {
  if (!Array.isArray(snapshot?.metrics)) return;
  const { updated, metrics } = snapshot;
  const row = metrics.find((item) => Array.isArray(item) && item[0] === 'Avatars served');
  if (!Number.isSafeInteger(updated) || updated > now + 60_000 || now - updated >= 86_400_000) return;
  if (!row || !Number.isSafeInteger(row[1]) || row[1] < 0) return;
  return { updated, value: row[1] };
}
