# Contributing to Arpegia

Thanks for your interest. This project follows a professional GitHub workflow, even while it has a single maintainer.

## Workflow

1. **Open or pick an issue.** Every change starts with an issue that has acceptance criteria.
2. **Create a short-lived branch from `main`:** `type/issue-number-short-description`, for example `feat/12-midi-file-loader` or `fix/31-sustain-pedal`.
3. **Commit with [Conventional Commits](https://www.conventionalcommits.org/):** `feat(parser): load tracks from standard MIDI files`. A commit hook checks the format.
4. **Open a pull request** with `Closes #N` and fill in the template. Keep PRs small (under about 400 changed lines).
5. **CI must pass:** format, lint, typecheck, tests with coverage and build.
6. **Squash and merge.** The PR title becomes the commit on `main`, so it must also follow Conventional Commits.

### Commit types

`feat`, `fix`, `docs`, `refactor`, `test`, `perf`, `build`, `ci`, `chore`, `style`, `revert`.

Suggested scopes: `parser`, `transport`, `practice`, `midi-input`, `audio`, `render`, `ui`, `ci`, `deps`.

## Local setup

```bash
corepack enable
pnpm install   # also installs the Git hooks
pnpm dev
```

Before pushing:

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## Code layout

```
src/
  core/        # pure TypeScript, no React or browser UI code; unit tested
  midi-input/  # Web MIDI adapter
  audio/       # piano sampler and scheduling
  render/      # piano roll and keyboard drawing
  ui/          # React components
docs/adr/      # architecture decision records
content/songs/ # bundled public-domain pieces, one folder each with its license
```

`ui`, `render` and `audio` may import from `core`. `core` must not import from them.

## Music files and assets

Never commit MIDI files, audio samples or images unless their license allows it. Each bundled piece needs a `meta.json` with its source and license (see [`content/songs/README.md`](content/songs/README.md)). Keep your personal practice files in `songs-private/`, which Git ignores.

## Architecture decisions

For any significant decision (a new library, a change in architecture), add an ADR in `docs/adr/` using the next number and the same format as the existing ones.
