/**
 * Writes the small MIDI files that the parser tests use, into tests/fixtures.
 *
 * The files are built byte by byte here instead of downloaded, so the project
 * owns them (no copyright questions) and anyone can see exactly what is inside.
 * Run it again after changing a fixture:
 *
 *   pnpm fixtures:midi
 */
import { mkdirSync, writeFileSync } from 'node:fs'

const PPQ = 480 // ticks per quarter note

/** A MIDI event with its delay in ticks since the previous event. */
interface TrackEvent {
  delta: number
  bytes: number[]
}

/** MIDI stores delays as variable-length numbers: 7 bits per byte, high bit = "more follows". */
function variableLength(value: number): number[] {
  const bytes = [value & 0x7f]
  let rest = value >> 7
  while (rest > 0) {
    bytes.unshift((rest & 0x7f) | 0x80)
    rest >>= 7
  }
  return bytes
}

function uint32(value: number): number[] {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff]
}

function uint16(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff]
}

function ascii(text: string): number[] {
  return [...text].map((char) => char.charCodeAt(0))
}

const tempo = (bpm: number): number[] => {
  const microsecondsPerBeat = Math.round(60_000_000 / bpm)
  return [
    0xff,
    0x51,
    0x03,
    (microsecondsPerBeat >> 16) & 0xff,
    (microsecondsPerBeat >> 8) & 0xff,
    microsecondsPerBeat & 0xff,
  ]
}
const trackName = (name: string): number[] => [0xff, 0x03, name.length, ...ascii(name)]
const program = (channel: number, number: number): number[] => [0xc0 | channel, number]
const noteOn = (channel: number, pitch: number, velocity: number): number[] => [
  0x90 | channel,
  pitch,
  velocity,
]
const noteOff = (channel: number, pitch: number): number[] => [0x80 | channel, pitch, 0]
const pedal = (channel: number, value: number): number[] => [0xb0 | channel, 64, value]

function track(events: TrackEvent[]): number[] {
  const body = events.flatMap((event) => [...variableLength(event.delta), ...event.bytes])
  const endOfTrack = [0x00, 0xff, 0x2f, 0x00]
  return [...ascii('MTrk'), ...uint32(body.length + endOfTrack.length), ...body, ...endOfTrack]
}

function midiFile(format: 0 | 1, tracks: TrackEvent[][]): Uint8Array {
  const header = [
    ...ascii('MThd'),
    ...uint32(6),
    ...uint16(format),
    ...uint16(tracks.length),
    ...uint16(PPQ),
  ]
  return new Uint8Array([...header, ...tracks.flatMap(track)])
}

const at = (delta: number, bytes: number[]): TrackEvent => ({ delta, bytes })

const fixtures: Record<string, Uint8Array> = {
  // Format 0: one track, piano on channel 0 and drums on channel 9 mixed together.
  'format-0.mid': midiFile(0, [
    [
      at(0, trackName('Format 0 demo')),
      at(0, tempo(120)),
      at(0, program(0, 0)),
      at(0, noteOn(0, 60, 100)),
      at(0, noteOn(9, 36, 80)),
      at(PPQ, noteOff(0, 60)),
      at(0, noteOff(9, 36)),
      at(0, noteOn(0, 64, 100)),
      at(PPQ, noteOff(0, 64)),
    ],
  ]),

  // Format 1: a conductor track with the tempo, then one track per hand.
  'format-1.mid': midiFile(1, [
    [at(0, tempo(90))],
    [
      at(0, trackName('Right hand')),
      at(0, noteOn(0, 72, 90)),
      at(PPQ, noteOff(0, 72)),
      at(0, noteOn(0, 74, 90)),
      at(PPQ, noteOff(0, 74)),
    ],
    [at(0, trackName('Left hand')), at(0, noteOn(1, 48, 70)), at(PPQ * 2, noteOff(1, 48))],
  ]),

  // Tempo goes from 120 to 60 BPM after two beats, so later beats last twice as long.
  'tempo-changes.mid': midiFile(1, [
    [at(0, tempo(120)), at(PPQ * 2, tempo(60))],
    [
      at(0, noteOn(0, 60, 100)),
      at(PPQ, noteOff(0, 60)),
      at(PPQ, noteOn(0, 62, 100)),
      at(PPQ, noteOff(0, 62)),
    ],
  ]),

  // Sustain pedal: down, a repeated "down", up, then down again until the end.
  'sustain-pedal.mid': midiFile(1, [
    [at(0, tempo(120))],
    [
      at(0, pedal(0, 127)),
      at(0, noteOn(0, 60, 100)),
      at(PPQ, noteOff(0, 60)),
      at(0, pedal(0, 100)),
      at(PPQ, pedal(0, 0)),
      at(0, noteOn(0, 64, 100)),
      at(0, pedal(0, 127)),
      at(PPQ * 2, noteOff(0, 64)),
    ],
  ]),

  // No tempo event at all: the MIDI standard says to play at 120 BPM.
  'no-tempo.mid': midiFile(0, [[at(0, noteOn(0, 60, 100)), at(PPQ, noteOff(0, 60))]]),
}

const outputDir = new URL('../tests/fixtures/', import.meta.url)
mkdirSync(outputDir, { recursive: true })
for (const [name, bytes] of Object.entries(fixtures)) {
  writeFileSync(new URL(name, outputDir), bytes)
  console.log(`wrote tests/fixtures/${name} (${bytes.length} bytes)`)
}
