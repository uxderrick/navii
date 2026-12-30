<div align="center">

# Navii

Generate a deterministic SVG avatar from a user ID. Keep the same face when a person changes jobs.

<a href="https://navii.dev">
  <img src="https://api.navii.dev/cast.svg?animated=1&size=120" alt="Navii cast — 24 unique deterministic mascots" width="100%" />
</a>

```
seed in  →  same avatar out, every time.
```

[![npm](https://img.shields.io/npm/v/@usenavii/core?label=%40usenavii%2Fcore)](https://www.npmjs.com/package/@usenavii/core)
[![npm](https://img.shields.io/npm/v/@usenavii/react?label=%40usenavii%2Freact)](https://www.npmjs.com/package/@usenavii/react)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Live demo](https://img.shields.io/badge/demo-navii.dev-c084fc)](https://navii.dev)

[Live demo](https://navii.dev) · [API playground](https://navii.dev#playground) · [Gallery](https://api.navii.dev/gallery) · [Docs](https://navii.dev/docs)

</div>

---

## One person, three jobs

| Nurse | Chef | Developer |
| :---: | :---: | :---: |
| ![Nurse](https://api.navii.dev/avatar/usr_7f3a9c2e.svg?job=nurse&identity=classic) | ![Chef](https://api.navii.dev/avatar/usr_7f3a9c2e.svg?job=chef&identity=classic) | ![Developer](https://api.navii.dev/avatar/usr_7f3a9c2e.svg?job=developer&identity=classic) |

Paste this URL into an image field in a no-code builder. Change only `job` to switch the gear.
Keep `identity=classic` to preserve the character underneath.

```text
https://api.navii.dev/avatar/usr_7f3a9c2e.svg?job=nurse&identity=classic
```

Use an opaque public ID for each person. The hosted service receives that ID.
For private accounts, generate the SVG locally.

| Task | Start here |
| --- | --- |
| Show a team member when their photo is missing | [Team directory](#team-directory) |
| Handle a missing or broken chat photo | [React message author](./packages/react/README.md#chat-photo-fallback) |
| Render without network access | [Offline TypeScript](./packages/core/README.md#offline-avatars) |
| Show the same person in different roles on a job board | [Job changes](#professions) |
| Add an image without installing a package | [Hosted SVG and PNG](#hosted-images) |

## Mock User Generator

Open the [Mock User Generator](https://navii.dev/tools/mock-users) from [Resources](https://navii.dev/resources) to create 5–100 fictional profiles. Choose a profession or group, then select **Shuffle users** to regenerate the profiles while keeping your selection.

Preview the gallery or table, then copy or download JSON, CSV or React JSX. Each profile includes an ID, name, example.com email address, job and hosted avatar URL.

For Figma, the free [Navii Avatar Components](https://www.figma.com/community/file/1719911706263707620/navii-avatar-components) library includes swappable mascots, initials, photo placeholders, badges and avatar stacks.

## Packages

| Package        | What it is                                                  |
| -------------- | ----------------------------------------------------------- |
| [`@usenavii/core`](./packages/core) | Framework-agnostic engine. Seed → SVG string. Pure TS.      |
| [`@usenavii/react`](./packages/react) | Thin React component. `<Navii seed="alice" />`.             |
| [`@usenavii/vue`](./packages/vue) | Vue 3 avatar and group components. |
| [`@usenavii/svelte`](./packages/svelte) | Svelte 5 avatar and group components. |
| [`@usenavii/react-native`](./packages/react-native) | Native avatars and groups. [Check the new native dependencies before upgrading from 0.32.0](./packages/react-native/README.md#install). |
| [`@usenavii/solid`](./packages/solid) | Reactive Solid avatar and group components. |
| [`@usenavii/angular`](./packages/angular) | Standalone Angular avatar and group components. |
| [`@usenavii/astro`](./packages/astro) | Server-rendered Astro avatar and group components. |
| `@usenavii/api`   | Hono app exposing `GET /avatar/:seed`. Deploy anywhere.     |
| [`usenavii`](./packages/flutter) | Flutter / Dart SDK. `Navii(seed: user.id)` via `flutter_svg`. Independent SemVer on pub.dev. |

---

## Install

```sh
# pick one
npm  add @usenavii/core
pnpm add @usenavii/core
yarn add @usenavii/core
bun  add @usenavii/core

# for React
npm add @usenavii/react
```

## Quick start

[Five avatar guides](https://navii.dev/docs/guides) cover job boards, team directories,
React chat, offline accounts and no-code tools. AI assistants can read the
[guide index](https://navii.dev/llms.txt) or [all five examples in Markdown](https://navii.dev/llms-full.txt).

### Node / browser (vanilla TS)

```ts
import { createAvatar } from '@usenavii/core';

const svg = createAvatar('usr_7f3a9c2e', { size: 96 });
```

### Team directory

Use the same ID in the directory and in chat. A display name can change or belong to two people.

```ts
const team = [
  { id: 'usr_7f3a9c2e', name: 'Sam', photo: null },
  { id: 'usr_b4e63017', name: 'Sam', photo: '/photos/sam.jpg' },
];

const portraits = team.map(({ id, name, photo }) => ({
  alt: name,
  src: photo || `https://api.navii.dev/avatar/${encodeURIComponent(id)}.svg`,
}));
```

### React

```tsx
import { Navii } from '@usenavii/react';

<Navii seed={user.id} size={64} title={user.name} animated />
```

### Professions

[Try the pack](https://navii.dev/builder#professions) · [Professions guide](https://navii.dev/docs/professions)

Use one stable public ID per person. For [job boards](https://navii.dev/docs/job-board),
keep the same face across jobs with `identity=classic` in the URL or
`professionParts: { classic: true }` in the JavaScript SDK. Change only `job` to switch outfits.

Use the pack alone when you want a repeatable mix of roles for demo profiles.

```tsx
createAvatar(user.id, { packs: ['professions'] })
createAvatar(user.id, { job: 'Senior Frontend Engineer' }) // developer
createAvatar(user.id, {
  job: 'ICU Nurse', paletteId: 'mint', background: 'ring', mood: 'happy',
  professionParts: { body: 'pear', eyes: 'star', mouth: 'smile', accessory: 'glasses' },
  size: 192, animated: true
})
<Navii seed={user.id} job="Registered Nurse" title={user.name} />
```

For a job board, keep the seed fixed and pass `professionParts={{ classic: true }}`.
This is the React equivalent of `identity=classic` in the hosted URL.

```tsx
import { Navii } from '@usenavii/react';

export function JobAvatar({ id, job }: { id: string; job: string }) {
  return <Navii seed={id} job={job} professionParts={{ classic: true }} title={job} />;
}
```

Omit `classic` to use the role's default design.

A nonblank `job` enables Professions automatically. It accepts a role slug or a
title. Matching ignores case, punctuation and common seniority markers. Navii checks
56 role names and 267 aliases before matching whole words and phrases.
`Student`, `CS Major` and `Graduate Student` select the Student design.
`Student Advisor` stays neutral.
For example, `Regional Customer Care Officer` maps to `customer-support`.
If there is no match, Navii checks the full title for software and IT roles.
`Fullstack Developer`, `Python Developer` and `React Native Developer` map to
`developer`. `Python Student` and `Business Developer` stay neutral.
With no job title, the Professions pack still picks from the original 22 roles to preserve existing avatars.
Use `PROFESSION_GROUPS` or `PROFESSION_IDS` from `@usenavii/core` to build a picker.
Use `developer-data` or `developer-designer` to show both roles explicitly.
When a title has no single match, Navii also recognizes pairs such as
`Software Engineer / Data Scientist` and `Web Developer and Designer`.
Other conflicting matches and unknown titles get a neutral
avatar with a tie. Blank titles behave like an omitted job. The pack takes
priority over other packs so the equipment fits. Use `professionParts` to change the body, eyes, mouth or accessory.
An explicit eye or mouth choice overrides that part of the mood. Leave a field
out to keep its default. Tools and uniforms stay in place.

`professionParts.body` accepts the eight shapes in `BaseBodyId` — `orb`, `tall`,
`squat`, `pear`, `pebble`, `dumpling`, `taro` and `wisp`. The broader
`BodyShapeId` type also includes shapes reserved for other packs.

For local titles or internal job names, map them to a role in your app.
Keep the original title on the profile. Use `title` for the accessible label.

```ts
import { createAvatar, type Profession } from '@usenavii/core'

const roles = new Map<string, Profession>([
  ['Experience Architect', 'designer'],
  ['Ingeniera de software', 'developer'],
])
const avatar = createAvatar(user.id, { job: roles.get(user.jobTitle) ?? user.jobTitle })
```

| Field | Count | Role slugs |
| --- | ---: | --- |
| Technology | 10 | `developer`, `developer-data`, `developer-designer`, `data-engineer`, `qa-engineer`, `cloud-devops`, `data-analyst`, `it-technician`, `product-manager`, `cybersecurity-analyst` |
| Health and science | 7 | `doctor`, `nurse`, `dentist`, `surgeon`, `pharmacist`, `veterinarian`, `scientist` |
| Education, law and business | 7 | `teacher`, `student`, `lawyer`, `judge`, `accountant`, `banker`, `real-estate-agent` |
| Aviation and public service | 6 | `pilot`, `flight-attendant`, `astronaut`, `police-officer`, `firefighter`, `soldier` |
| Engineering and trades | 8 | `architect`, `civil-engineer`, `construction-worker`, `electrician`, `mechanic`, `plumber`, `carpenter`, `farmer` |
| Arts, media and sport | 11 | `artist`, `designer`, `photographer`, `filmmaker`, `musician`, `dj`, `actor`, `journalist`, `writer`, `content-creator`, `footballer` |
| Services | 7 | `chef`, `customer-support`, `barber`, `hairdresser`, `tailor`, `delivery-rider`, `cashier` |

For the hosted API, request `/avatar/42.svg?job=product-manager&body=tall&palette=mint` or
`/avatar/42.png?job=Senior%20Frontend%20Engineer` from your server.
All packs and avatar options are free. You can embed these URLs without a license key.

### Solid, Angular, and Astro

Install `@usenavii/solid`, `@usenavii/angular`, or `@usenavii/astro`. Each package exports `Navii` and `NaviiGroup`. See the [Solid](./packages/solid/README.md), [Angular](./packages/angular/README.md), and [Astro](./packages/astro/README.md) guides for framework setup and server rendering.

### Flutter

```sh
flutter pub add usenavii
```

```dart
import 'package:usenavii/usenavii.dart';

Navii(
  seed: user.id,
  size: 64,
  title: user.name,
)
```

See the [Flutter SDK guide](https://navii.dev/docs/sdk-flutter),
[`packages/flutter`](./packages/flutter), and the
[example app](./packages/flutter/example).

### Hosted images

```html
<img src="https://api.navii.dev/avatar/usr_7f3a9c2e.svg?size=96" alt="Sam" />
```

Use a stable public ID as the seed, and keep email addresses out of URLs.

For PNG output (e.g. emails, OG images), append `.png`:

```html
<img src="https://api.navii.dev/avatar/usr_7f3a9c2e.png?size=256" alt="Sam" />
```

Don't have a seed yet? `/random` returns a fresh avatar each request — same URL, different avatar every refresh. Read the chosen seed from the `X-Navii-Seed` header if you want to persist it:

```html
<img src="https://api.navii.dev/random?size=96" />
```

---

## The seed: read this once

The **seed determines the avatar**. Same seed always produces the same avatar — that's the whole contract.

**Rule of thumb:** pass a *stable unique identifier* per user.

| Seed input                | Recommendation                                              |
| ------------------------- | ----------------------------------------------------------- |
| `user.id` / UUID          | ✅ Best. Stable and globally unique.                        |
| `seedFromEmail(email)`    | ✅ Good. Hashed email — stable, unique, no PII on the wire. |
| `user.email` (raw)        | ⚠️ Leaks email into URLs, logs, Referer headers. Hash it.   |
| `user.name` alone         | ⚠️ Names collide. Two "Alice"s get the same avatar.         |
| `${name}-${createdAt}`    | ✅ Fine fallback if no ID exists. Bake at signup.           |
| `Date.now()` at render    | ❌ **Don't.** Breaks determinism — changes every reload.    |

If your app *only* has a display name, compose a stable seed at signup time (e.g. `${name}-${createdAt}`) and store it. Never derive the seed from the current time at render — the avatar must be reproducible.

### Using emails as seeds

Raw emails in URLs leak through server access logs, Referer headers, browser history, CDN cache keys, and analytics pixels. Hash the email first — `sha256` of the trimmed + lowercased address:

```ts
import { seedFromEmail } from '@usenavii/core';

const s = seedFromEmail(user.email);  // e.g. "973dfe46…b4e813b"
createAvatar(s);
// or hit the API: `https://api.navii.dev/avatar/${s}.svg`
```

Two services that both hash with `seedFromEmail()` end up with the same seed for the same person, so avatars stay consistent across products.

`Navii.seed({ email })` hashes by default since v0.7. Pass `{ hashEmail: false }` only when migrating off raw-email seeds and you need existing avatars to stay stable.

The API echoes a warning header (`x-navii-warning: plaintext-email-seed`) when an email-shaped seed reaches it. Treat it as a nudge to hash on the client.

---

## API reference

### `@usenavii/core`

```ts
createAvatar(seed: string, options?: AvatarOptions): string
random(options?: AvatarOptions): { svg: string; seed: string }
selectAvatar(seed: string, options?: AvatarOptions): AvatarSpec
renderAvatar(spec:  AvatarSpec, options?: AvatarOptions): string
renderGroup(seeds:  string[],   options?: GroupOptions):  string

// ergonomic helpers
seed(fields:  SeedFields): string          // pick most-unique field
build(spec?:  BuildSpec, opts?): string    // manual mix-and-match (no seed)

// namespace bundle
Navii.{ create, random, render, select, group, seed, build }
```

#### `Navii.seed({ id, email, name, createdAt })`

Picks the most-unique stable field automatically. Prefers `id` → `email` → `name+createdAt` → `name`. Stops devs accidentally passing display names.

```ts
import { Navii } from '@usenavii/core';

const s = Navii.seed({ id: user.id, email: user.email, name: user.name });
const svg = Navii.create(s);
```

#### `Navii.random({ ...options })`

Picks a fresh seed for you and renders the avatar. Returns `{ svg, seed }` so you can persist the seed (typical: save to user profile so the avatar is stable on next visit).

```ts
const { svg, seed } = Navii.random({ size: 96 });
await db.users.update(user.id, { naviiSeed: seed });
```

In React, stabilize across re-renders with `useState`:

```tsx
const [{ seed }] = useState(() => Navii.random());
return <Navii seed={seed} />;
```

#### `Navii.build({ body, eyes, mouth, ... })`

Direct construction from explicit part choices — no seed. For brand mascots, logo marks, designer-curated avatars.

```ts
const svg = Navii.build({
  body: 'tall', eyes: 'star', mouth: 'grin',
  palette: 'violet', topper: 'crown',
}, { size: 192, animated: true });
```

Any field left unspecified falls back to its first variant.

#### `AvatarOptions`

| Option       | Type                                                  | Default      |
| ------------ | ----------------------------------------------------- | ------------ |
| `size`       | `number` (px)                                         | `96`         |
| `job` | Job title or [profession slug](#professions) | none |
| `professionParts` | Optional body, eyes, mouth and accessory for a profession | role defaults |
| `paletteId`  | known palette id (e.g. `'mint'`)                      | seed-derived |
| `palette`    | `Palette` object — runtime/brand palette, no registration needed. Wins over `paletteId`. | none |
| `background` | `'none' \| 'solid' \| 'ring'` or `{ color }`          | seed-derived |
| `mood`       | `'neutral' \| 'happy' \| 'serious' \| 'sleepy' \| 'wink'` — overrides seed-derived eyes + mouth with a curated pair. Same seed + mood = byte-identical. | `'neutral'` |
| `title`      | accessible label (sets `<title>` + `aria-label`)      | none         |
| `animated`   | `boolean` — emits idle animation `<style>` block      | `false`      |

#### `GroupOptions` (extends `AvatarOptions`)

| Option         | Type     | Default    | Notes                                            |
| -------------- | -------- | ---------- | ------------------------------------------------ |
| `size`         | `number` | `64`       | Per-tile size in px.                             |
| `overlap`      | `number` | `0.3`      | Fraction of tile that overlaps previous (0–0.7). |
| `max`          | `number` | all        | Cap tiles; remainder collapse into a `+N` chip.  |
| `ring`         | `string` | `#ffffff`  | Border ring around each tile.                    |
| `tileBg`       | `string` | `#ffffff`  | Solid fill behind avatar inside the clip.        |
| `counterFill`  | `string` | `#E5E7EB`  | Background of the `+N` tile.                     |
| `counterInk`   | `string` | `#374151`  | Text color of the `+N` tile.                     |

### `@usenavii/react`

```tsx
<Navii
  seed={user.id}        // required
  size={64}             // px, default 96
  paletteId="mint"      // optional override
  palette={brand}       // optional — runtime Palette object, wins over paletteId
  background="ring"     // 'none' | 'solid' | 'ring' | { color }
  mood="happy"          // 'neutral' | 'happy' | 'serious' | 'sleepy' | 'wink'
  title={user.name}     // accessible label
  animated              // idle animation
  className="rounded-full"
  alt="Alice's avatar"  // falls back to `title`
/>
```

Renders as a memoized `<img src="data:image/svg+xml;...">` so the SVG is treated as opaque by the browser (no inline scripting surface).

```tsx
import { NaviiGroup } from '@usenavii/react';

<NaviiGroup
  seeds={team.map((u) => u.id)}
  size={48}
  overlap={0.3}
  max={5}                // overflow collapses into "+N" tile
  ring="#0a0a0b"
/>
```

`<NaviiGroup>` wraps core's `renderGroup()` and computes the `<img>` width from `size + overlap + max` so layout is stable.

### `@usenavii/api` — hosted endpoint

| Method | Path                  | Purpose                                |
| ------ | --------------------- | -------------------------------------- |
| `GET`  | `/`                   | Landing page + interactive playground. |
| `GET`  | `/api`                | JSON index of endpoints + version.     |
| `GET`  | `/avatar/:seed`       | Single avatar as SVG.                  |
| `GET`  | `/avatar/:seed.png`   | Same avatar rastered to PNG.           |
| `GET`  | `/random`             | Fresh avatar each request, same URL. `no-store`. Chosen seed surfaced via `X-Navii-Seed` header. |
| `GET`  | `/random.png`         | Same as `/random` but PNG.             |
| `GET`  | `/group?seeds=a,b,c`  | Overlapping group as SVG.              |
| `GET`  | `/gallery`            | HTML grid of seeded avatars (debug).   |
| `GET`  | `/healthz`            | Liveness probe.                        |

**Query params** (apply to `/avatar/:seed[.png]`):

| Param        | Type     | Default | Notes                                          |
| ------------ | -------- | ------- | ---------------------------------------------- |
| `size`       | `int`    | `96`    | Clamped to 16–1024.                            |
| `fit`        | `enum`   | none    | `fit=mascot` centers the mascot and aims to fit its longest side to 75% of the image. It adds a ring unless you set `background`. Flat designs and workspace glyphs keep their layout. Requires the Node rasterizer. |
| `palette`    | `string` | seeded  | Palette id, e.g. `mint`, `indigo`.             |
| `background` | `enum`   | seeded  | `none` \| `solid` \| `ring`.                   |
| `mood`       | `enum`   | seeded  | `neutral` \| `happy` \| `serious` \| `sleepy` \| `wink`. Overrides seed-derived eyes + mouth. |
| `job` | `string` | none | [Professions](#professions) title or slug. Free. |
| `body`, `eyes`, `mouth`, `accessory` | `string` | role defaults | One query parameter per profession feature. |
| `title`      | `string` | none    | Accessible label.                              |
| `animated`   | `1` / `0`| `0`     | Idle animation (SVG only — ignored for PNG).   |
| `tileBg`     | `string` | none    | Solid color behind avatar.                     |

Responses set `Cache-Control: public, max-age=31536000, immutable` — safe for CDN fronting.

---

## Parts catalog

| Part         | Variants                                            | Count |
| ------------ | --------------------------------------------------- | ----- |
| `palette`    | indigo, mint, amber, sky, violet, cyan, rose, lime, peach, teal, sand, plum, coral, forest, slate, fuchsia, terracotta, navy, lavender, charcoal, butter, aqua | 22 |
| `body`       | orb, tall, squat, pear, pebble, dumpling, taro, wisp | 8    |
| `eyes`       | round, wide, squint, wink, sleepy, star, heart, oval, dot, cross | 10 |
| `mouth`      | smile, grin, open, flat, smirk, awe, tongue, tooth, wave, dot | 10 |
| `antenna`    | none, classic, curl, double, spike                  | 5     |
| `accessory`  | none, blush, freckles, sparkle, glasses, eyepatch, mole | 7 |
| `background` | none, solid, ring                                   | 3     |
| `topper`     | none, ears, roundEars, horn, horns, tuft, cap, leaf, headband, halo, crown, antlers | 12 |

Discrete combinatorial space: 22 × 8 × 10 × 10 × 5 × 7 × 3 × 12 = **22,176,000** distinct avatars.

**Continuous params** ride on top of every seed:

- Hue rotation: ±30°
- Body scale: 0.92×–1.08×
- Eye gap shift: ±2 (viewBox units)
- Mouth curvature: 0.85×–1.15×
- Antenna tilt: ±8°

Discrete × continuous = effectively unbounded output, still fully deterministic.

---

## Determinism guarantee

`createAvatar(seed)` is a pure function. Same seed → same byte-identical SVG.

- PRNG: `sfc32` seeded from a `cyrb53` hash of the seed string.
- Part picks happen in a **fixed order**. New parts are appended to the end of the stream, so adding variants in future releases never shifts existing seeds' selections.
- No environment lookups, no `Date.now()`, no `Math.random()`, no module-level state.

This means: a backend can render the same avatar in Node that the browser renders in React, and a Cloudflare Worker rasters to PNG — all from the same seed, all byte-identical.

---

## Roadmap

Highlights:

- More part variants (more eyes, mouths, antennae)
- Compound accessories + outfit slot
- Cloudflare Worker deploy (resvg-wasm)
- `Navii.seed({ id, email, name, createdAt })` ergonomic helper
- React Native binding, CLI
- Avatar builder UI (manual mix-and-match without seed)

---

## Develop

Use Node.js 22.23.5+, 24.22.3+, or 26.13.1+ and pnpm 12.31.0. CI tests all three versions. The API container runs Node.js 24.24.0.

```bash
pnpm install
pnpm build          # builds all JavaScript packages and the Figma plugin
pnpm test           # runs release audit tests, then package tests
pnpm dev:api        # hot-reload hosted endpoint on :8787

# Flutter SDK (independent of pnpm)
cd packages/flutter && flutter pub get && flutter test
cd example && flutter run -d chrome
```

---

## Changelog

See [`CHANGELOG.md`](./CHANGELOG.md) for a per-version list of changes to `@usenavii/core` and `@usenavii/react`. Both packages ship in lockstep and follow [SemVer](https://semver.org).

Release policy: published versions are never rewritten — any change after publish is a new patch (minimum). If a published version contains a critical bug, we publish the fix and mark the bad version deprecated, so `npm install` surfaces a warning with the upgrade target. Details in [`CONTRIBUTING.md`](./CONTRIBUTING.md).

---

## License

[MIT License](./LICENSE)
