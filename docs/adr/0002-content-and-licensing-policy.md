# 0002. Content and licensing policy

- **Status:** Accepted
- **Date:** 2026-12-11

## Context

Commercial piano apps license songs from publishers. Arpegia will not pay for licenses, but should still let people practice the songs they want. A MIDI file of a copyrighted song is a derivative work, and even a MIDI file of a public-domain piece can have its own copyright if someone made it by hand.

## Decision

- The code is under the MIT License.
- The repository only bundles compositions in the public domain (composer died more than 100 years ago and published before 1930), with MIDI files made for this project under CC0 or carrying a free license. Each piece has a `meta.json` and an entry in `THIRD_PARTY_NOTICES.md`.
- Users load their own MIDI files. Files are processed in the browser and never uploaded.
- No feature downloads, searches for or links to MIDI files of copyrighted songs.
- The project does not use the names, logos or visuals of commercial piano apps.
- `songs-private/` is ignored by Git for personal practice files.

## Consequences

- Arpegia does not host user content, so it needs no takedown process. Adding cloud storage or sharing later would require a new ADR, terms of use and a takedown process.
- The bundled catalogue is small and classical. That is acceptable for a practice tool where users bring their own files.

This is a design policy, not legal advice.
