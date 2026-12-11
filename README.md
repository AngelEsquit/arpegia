# Arpegia

Practice piano with any MIDI file. Arpegia shows the notes falling toward a virtual keyboard, listens to your MIDI keyboard, and waits until you play the right note.

> **Status:** early development (v0.0, project foundations). Nothing to practice with yet.

**Live demo:** https://angelesquit.github.io/arpegia/

## Planned features

- Open a local `.mid` file (drag and drop). Files never leave your computer.
- Falling-notes piano roll with an 88-key keyboard, and a 61-key mode.
- Playback with a piano sound, pause, and tempo from 25% to 150%.
- Live input from a USB MIDI keyboard.
- Wait mode: the song pauses until you play the right note.
- Hands separately and A-B loop.
- Sheet music view (v2.0).

See the [milestones](https://github.com/AngelEsquit/arpegia/milestones) for the roadmap.

## Supported browsers

Live MIDI keyboard input uses the [Web MIDI API](https://developer.mozilla.org/docs/Web/API/Web_MIDI_API), available in **Chrome, Edge and Firefox** on desktop. Safari and iOS do not support it.

## Tech stack

TypeScript, React, Vite, Tailwind CSS, Vitest and Testing Library, oxlint and Prettier, GitHub Actions and GitHub Pages. Later milestones add PixiJS, Tone.js, `@tonejs/midi` and Zustand. Decisions are recorded in [`docs/adr`](docs/adr).

## Run it locally

Requirements: Node.js 22 or later and pnpm (`corepack enable`).

```bash
pnpm install
pnpm dev
```

| Command           | What it does                       |
| ----------------- | ---------------------------------- |
| `pnpm dev`        | Start the dev server               |
| `pnpm build`      | Typecheck and build for production |
| `pnpm test`       | Run unit tests once                |
| `pnpm test:watch` | Run unit tests in watch mode       |
| `pnpm lint`       | Lint with oxlint                   |
| `pnpm format`     | Format with Prettier               |
| `pnpm typecheck`  | Typecheck without building         |

## Content and copyright

Arpegia does not include or download copyrighted songs. It only ships pieces in the public domain whose MIDI files were made for this project or carry a free license, each listed with its source and license in [`content/songs`](content/songs) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Use only MIDI files you have the right to use.

Arpegia is an independent project and is not affiliated with any commercial piano learning app.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code under the [MIT License](LICENSE). Bundled music and sound samples keep their own licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
