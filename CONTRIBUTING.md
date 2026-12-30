# Contributing

Please follow the [Navii Code of Conduct](./CODE_OF_CONDUCT.md). It explains how to report a concern privately.

Small project, mostly solo. The notes below exist so consumers of `@usenavii/core`, `@usenavii/react`, `@usenavii/react-native`, `@usenavii/vue`, and `@usenavii/svelte` know what to expect from a version bump.

## Development tooling

Use Node.js 22.23.5+, 24.22.3+, or 26.13.1+ and the pnpm version pinned in `package.json`.
Run `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm typecheck`,
`pnpm test`, and `pnpm test:artifacts` before submitting changes.

`tsrs` runs the TypeScript checks and compiles the API package. The `typescript`
alias points to Microsoft's `@typescript/typescript6` compatibility package
because tsup and Svelte tooling use the TypeScript 6 compiler API.
`svelte-check` validates the `.svelte` components as well as their TypeScript.

The Flutter package and example require Flutter 3.35 or newer and Dart 3.9
or newer. Run their existing analysis and test commands with Flutter stable.

For React Native changes, run `pnpm --filter @usenavii/react-native test`.
The tests simulate native frames and accessibility events. Before releasing motion changes,
check the [native setup](./packages/react-native/README.md#install) on iOS and Android.
Toggle Reduce Motion while an animated group is visible. Check that the avatars stop
and resume, the overflow count stays still and scrolling remains smooth.

## Versioning

All packages follow [SemVer](https://semver.org) and ship in **lockstep** — they always have the same version, and each framework package depends on the matching `@usenavii/core` via `workspace:^<version>`.

**Exception:** the Flutter package `usenavii` in [`packages/flutter`](./packages/flutter) versions independently on [pub.dev](https://pub.dev/packages/usenavii) and is **not** included in the npm release matrix (`.github/workflows/release.yml`). Map Flutter ↔ core versions in the root `CHANGELOG.md` / `packages/flutter/CHANGELOG.md`.

| Bump | When |
|------|------|
| `patch` (`0.4.x`) | Bug fix. No public API change. Safe upgrade. |
| `minor` (`0.x.0`) | New surface, backward compatible. Existing code keeps working. |
| `major` (`x.0.0`) | Breaking change. Documented in `CHANGELOG.md` under `Changed`. |

Because we are still on `0.x`, treat minor bumps as *potentially* breaking per the SemVer spec. Any breakage is called out explicitly in `CHANGELOG.md`.

## Never republish a version

A published version is final. Any change after publish requires a **new patch** (minimum). This is enforced by:

1. **npm registry immutability** — published tarballs cannot be overwritten.
2. **CI** — `.github/workflows/release.yml` checks `npm view` and skips the publish step if the version already exists.

If a published version has a critical bug, the fix path is:

1. Land the fix.
2. Bump patch and publish (e.g. `0.4.0` → `0.4.1`).
3. Run the **deprecate** workflow against the bad version with a message pointing to the fix.

## Deprecating a bad release

Manual GitHub Actions trigger — no local `npm login` needed.

1. Go to **Actions → deprecate → Run workflow**.
2. Inputs:
   - `package` — `@usenavii/core`, `@usenavii/react`, `@usenavii/react-native`, `@usenavii/vue`, `@usenavii/svelte`, or `all`
   - `version` — e.g. `0.4.0`
   - `message` — e.g. `Critical bug in seed derivation, upgrade to 0.4.1`
3. Consumers see `npm warn deprecated @usenavii/react@0.4.0: …` on their next install.
4. Record the deprecation in the next release's `CHANGELOG.md` under `### Deprecated`.

To un-deprecate, re-run with an empty message.

## Release checklist

For both npm and Flutter, tag a commit that is already on `main`. After
`git fetch origin main`, run `git merge-base --is-ancestor HEAD origin/main`
from the release commit. Continue only if it exits with status 0.

For an image-only build, run the [release workflow](.github/workflows/release.yml)
manually from `main`. Selecting a release tag can also publish packages.

### npm packages

- [ ] All `packages/{core,react,react-native,vue,svelte,solid,angular,astro}/package.json` versions match and are bumped
- [ ] Each framework package's `dependencies."@usenavii/core"` is `workspace:^<new version>`
- [ ] `CHANGELOG.md` has a finalized section for the new version (move from `[Unreleased]`, add date, add compare link)
- [ ] `node scripts/release-audit.mjs vX.Y.Z` finds the exact `## [X.Y.Z]` heading for the release.
- [ ] `pnpm build && pnpm typecheck && pnpm test && pnpm test:artifacts` passes. The root `pnpm test` runs the package tests before the release audit tests.
- [ ] Tag `vX.Y.Z` matches the version in `packages/core/package.json`
- [ ] Push only the release tag with `git push origin vX.Y.Z`. CI publishes the SDKs, API image and GitHub release notes.
- [ ] Confirm `packages/flutter` is **not** in the npm publish loop (pub.dev is separate)

### Flutter (`usenavii` on pub.dev)

- [ ] Bump `packages/flutter/pubspec.yaml` version independently
- [ ] Update `packages/flutter/CHANGELOG.md` and the version-mapping table in root `CHANGELOG.md`
- [ ] `cd packages/flutter && flutter analyze --no-fatal-infos && flutter test`
- [ ] `dart pub publish --dry-run` succeeds
- [ ] Push `usenavii-vX.Y.Z` matching the version in `packages/flutter/pubspec.yaml`. The [Flutter workflow](.github/workflows/publish-flutter.yml) checks the tag, runs the tests and publishes to pub.dev.

## CHANGELOG entries

Format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Sections used:

- **Added** — new public API or behavior
- **Changed** — change to existing public behavior
- **Deprecated** — versions or APIs marked for removal
- **Removed** — APIs gone
- **Fixed** — bug fixes
- **Security** — anything with a security implication

Write entries from the consumer's point of view. Skip internal refactors, doc-only commits, and CI churn — they don't belong in a CHANGELOG that consumers read to decide whether to upgrade.

Angular builds use the TypeScript 6 compatibility package required by its compiler.
