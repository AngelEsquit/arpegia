# Bundled songs

Only public-domain compositions with a MIDI file that is free to share go here.

Rules:

- The composition must be in the public domain in practice everywhere: the composer died more than 100 years ago and the work was published before 1930.
- The MIDI file must be made for this project (released under CC0) or carry a free license (CC0, CC BY or CC BY-SA). Files from "free MIDI" sites without a clear license are not allowed.
- One folder per piece, for example `content/songs/satie-gymnopedie-1/`, with the `.mid` file and a `meta.json`:

```json
{
  "title": "Gymnopédie No. 1",
  "composer": "Erik Satie",
  "composerDied": 1925,
  "firstPublished": 1888,
  "midiBy": "Angel Esquit",
  "source": "Transcribed from the 1888 edition",
  "license": "CC0-1.0"
}
```

- Add the piece to `THIRD_PARTY_NOTICES.md`.
