# 0001. Build a web app with TypeScript and React

- **Status:** Accepted
- **Date:** 2026-12-11

## Context

Arpegia must read MIDI files, draw falling notes at 60 fps, play piano sound and receive live input from a USB MIDI keyboard (first target: Yamaha PSR-E433). The first platform is a desktop browser. The project is also a portfolio piece, so the stack should match what frontend teams use today.

## Decision

- Web app built with TypeScript (strict), React and Vite, managed with pnpm.
- Live input through the Web MIDI API, supported in Chrome, Edge and Firefox.
- Styling with Tailwind CSS. Unit tests with Vitest and Testing Library; end-to-end tests with Playwright later.
- Linting with oxlint and formatting with Prettier.
- Planned for later milestones: `@tonejs/midi` to parse files, Tone.js for audio, PixiJS for the piano roll, Zustand for state.
- Logic lives in `src/core`, pure TypeScript with no UI dependencies.
- Deployed to GitHub Pages.

## Consequences

- No installation for users; a live demo is always available.
- Safari and iOS cannot use a MIDI keyboard. The app detects this and says so.
- Browser audio adds some latency; it must be measured and compensated (milestone v0.2).
- A desktop build with Tauri remains possible without rewriting the frontend.
