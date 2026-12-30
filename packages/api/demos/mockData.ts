import { createRng, PROFESSION_IDS, type Profession } from '@usenavii/core';

const first = 'Ama Mei Kofi Nora Yara Theo Ayo Mina Leo Luca Rina Zuri Niko Adjoa Kai Alex Elia Anu Sora Musa Jon Jade Ren Mateo Nia'.split(' ');
const last = 'Mensah Kim Owusu Silva Martin Patel Chen Ford Sato Okafor Reyes Asare Ahmed Park Costa Lin Clark Shah Khan Adu'.split(' ');

export function title(job: string) {
  if (job === 'developer-data') return 'Developer + Data';
  if (job === 'developer-designer') return 'Developer + Designer';
  if (job === 'qa-engineer') return 'QA engineer';
  if (job === 'cloud-devops') return 'Cloud & DevOps';
  if (job === 'dj') return 'DJ';
  if (job === 'it-technician') return 'IT technician';
  return job.charAt(0).toUpperCase() + job.slice(1).replaceAll('-', ' ');
}

const colors = 'mint rose amber violet teal coral lime sky indigo peach fuchsia cyan'.split(' ');

// Only use complete first-name, last-name and palette cycles from a 32-bit draw.
const cycle = first.length * last.length * colors.length;
const limit = Math.floor(2 ** 32 / cycle) * cycle;

export function shuffleSeed(previous: number | undefined, draw: () => number) {
  // Redraw a repeated palette so its neighbor gets no extra probability.
  let seed: number;
  do {
    seed = draw();
  } while (seed >= limit || (previous !== undefined && seed % colors.length === previous % colors.length));
  return seed;
}

export function users(seed: number, count: number, jobs: readonly Profession[] = PROFESSION_IDS) {
  if (!Number.isInteger(count) || count < 5 || count > 100 || !jobs.length) throw new RangeError('Invalid selection');
  const rng = createRng('roles-' + seed);
  const roles = [...jobs];
  for (let i = roles.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [roles[i], roles[j]] = [roles[j]!, roles[i]!];
  }
  return Array.from({ length: count }, (_, i) => {
    // The two offsets cover every first/last combination before repeating.
    const a = first[(seed + i * 7) % first.length]!;
    const b = last[(Math.floor(seed / first.length) + i * 3 + Math.floor(i / first.length)) % last.length]!;
    const job = roles[i % roles.length]!;
    const palette = colors[(seed + i * 5 + Math.floor(i / colors.length)) % colors.length]!;
    const face = createRng(seed + '-' + i);
    const eyes = face.pick(['dot', 'round', 'wink', 'wide', 'squint']);
    const mouth = face.pick(['smile', 'grin', 'smile', 'open']);
    const id = 'u_' + seed.toString(36) + '_' + (i + 1);
    return {
      id, name: a + ' ' + b, email: (a + '.' + b).toLowerCase() + '@example.com',
      job: title(job), avatar: 'https://navii.dev/avatar/' + id + '?job=' + job + '&palette=' + palette + '&eyes=' + eyes + '&mouth=' + mouth + '&size=160&fit=mascot&background=none',
    };
  });
}

export function serialize(rows: ReturnType<typeof users>, format: string) {
  if (format === 'csv') {
    const quote = (value: string) => '"' + value.replaceAll('"', '""') + '"';
    return [Object.keys(rows[0]!).join(','), ...rows.map(row => Object.values(row).map(quote).join(','))].join('\r\n');
  }
  const json = JSON.stringify(rows, null, 2);
  if (format !== 'react') return json;
  return 'const users = ' + json + ';\n\n' + `export default function People() {
  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>
          <img width={48} height={48} src={user.avatar} alt="" />
          {user.name} — {user.job}
        </li>
      ))}
    </ul>
  );
}`;
}
