// @vitest-environment node
// This module is pure TypeScript with no DOM, so it runs in plain Node instead of jsdom.
import { readFileSync } from 'node:fs'
import { MidiParseError, parseMidi } from './parse-midi'

// The fixtures are tiny files made by scripts/generate-midi-fixtures.ts.
function fixture(name: string): Uint8Array {
  return readFileSync(new URL(`../../tests/fixtures/${name}`, import.meta.url))
}

describe('parseMidi', () => {
  describe('format 0', () => {
    const song = parseMidi(fixture('format-0.mid'))

    it('splits the single mixed track into one track per channel', () => {
      expect(song.tracks.map((track) => track.channel)).toEqual([0, 9])
    })

    it('reads notes with start, duration, pitch and velocity', () => {
      const [piano] = song.tracks
      expect(piano.notes).toEqual([
        { pitch: 60, start: 0, duration: 0.5, velocity: 100 / 127 },
        { pitch: 64, start: 0.5, duration: 0.5, velocity: 100 / 127 },
      ])
    })

    it('marks the channel 10 drums as percussion', () => {
      expect(song.tracks.map((track) => track.isPercussion)).toEqual([false, true])
    })

    it('reads the song name and duration', () => {
      expect(song.name).toBe('Format 0 demo')
      expect(song.duration).toBe(1)
    })
  })

  describe('format 1', () => {
    const song = parseMidi(fixture('format-1.mid'))

    it('drops the conductor track because it has no notes', () => {
      expect(song.tracks.map((track) => track.name)).toEqual(['Right hand', 'Left hand'])
    })

    it('keeps each track on its own channel with its instrument', () => {
      const [right, left] = song.tracks
      expect(right.channel).toBe(0)
      expect(left.channel).toBe(1)
      expect(right.instrument).toBe('acoustic grand piano')
    })

    it('uses the tempo from the conductor track for every track', () => {
      expect(song.tempos).toHaveLength(1)
      expect(song.tempos[0].bpm).toBeCloseTo(90, 3)
      // At 90 BPM a beat lasts 60 / 90 = 0.667 seconds.
      const [, left] = song.tracks
      expect(left.notes[0].duration).toBeCloseTo(4 / 3, 5)
    })
  })

  describe('tempo changes', () => {
    const song = parseMidi(fixture('tempo-changes.mid'))

    it('lists every tempo change with its time in seconds and ticks', () => {
      expect(song.tempos).toEqual([
        { time: 0, ticks: 0, bpm: 120 },
        { time: 1, ticks: 960, bpm: 60 },
      ])
    })

    it('converts note times using the tempo in effect at each moment', () => {
      const [piano] = song.tracks
      // Beat 1 at 120 BPM lasts 0.5 s. After the change, a beat lasts 1 s.
      expect(piano.notes.map(({ start, duration }) => ({ start, duration }))).toEqual([
        { start: 0, duration: 0.5 },
        { start: 1, duration: 1 },
      ])
      expect(song.duration).toBe(2)
    })

    it('starts at the default 120 BPM when the file sets no tempo', () => {
      const noTempo = parseMidi(fixture('no-tempo.mid'))
      expect(noTempo.tempos).toEqual([{ time: 0, ticks: 0, bpm: 120 }])
      expect(noTempo.tracks[0].notes[0].duration).toBe(0.5)
    })
  })

  describe('sustain pedal', () => {
    const [piano] = parseMidi(fixture('sustain-pedal.mid')).tracks

    it('turns CC64 events into down/up intervals and ignores repeated "down" values', () => {
      expect(piano.sustain[0]).toEqual({ start: 0, end: 1 })
    })

    it('closes a pedal still held at the end of the track', () => {
      expect(piano.sustain).toEqual([
        { start: 0, end: 1 },
        { start: 1, end: 2 },
      ])
    })

    it('keeps note durations as the time the key is held', () => {
      expect(piano.notes[0].duration).toBe(0.5)
    })
  })

  it('accepts an ArrayBuffer as well as a Uint8Array', () => {
    const bytes = fixture('no-tempo.mid')
    const buffer = new Uint8Array(bytes).buffer
    expect(parseMidi(buffer).tracks).toHaveLength(1)
  })

  it('throws a MidiParseError for bytes that are not a MIDI file', () => {
    const notMidi = new TextEncoder().encode('this is not a midi file')
    expect(() => parseMidi(notMidi)).toThrow(MidiParseError)
  })
})
