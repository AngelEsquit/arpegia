import { Midi } from '@tonejs/midi'
import type { Track } from '@tonejs/midi'
import type { PedalInterval, Song, SongNote, SongTrack, TempoChange } from './song'

/** Controller number of the sustain (damper) pedal in the MIDI standard. */
const SUSTAIN_PEDAL = 64

/** MIDI files with no tempo event play at 120 beats per minute. */
const DEFAULT_BPM = 120

/** Thrown when the bytes are not a valid Standard MIDI File. */
export class MidiParseError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'MidiParseError'
  }
}

/**
 * Turns the bytes of a .mid file into a Song.
 *
 * Works with format 0 files (one track with every channel mixed together) and
 * format 1 files (one track per part). @tonejs/midi splits a mixed track into
 * one track per channel and instrument, so both formats give the same shape.
 */
export function parseMidi(data: ArrayBuffer | Uint8Array): Song {
  let midi: Midi
  try {
    midi = new Midi(data)
  } catch (error) {
    throw new MidiParseError('This file is not a valid MIDI file.', { cause: error })
  }

  const tracks = midi.tracks.filter((track) => track.notes.length > 0).map(toSongTrack)

  return {
    name: midi.name,
    duration: Math.max(0, ...tracks.flatMap((track) => track.notes.map(noteEnd))),
    ppq: midi.header.ppq,
    tempos: toTempoChanges(midi),
    tracks,
  }
}

function toSongTrack(track: Track): SongTrack {
  const notes: SongNote[] = track.notes
    .map((note) => ({
      pitch: note.midi,
      start: note.time,
      duration: note.duration,
      velocity: note.velocity,
    }))
    .sort((a, b) => a.start - b.start || a.pitch - b.pitch)

  const trackEnd = Math.max(...notes.map(noteEnd))

  return {
    name: track.name,
    channel: track.channel,
    instrument: track.instrument.name,
    isPercussion: track.instrument.percussion,
    notes,
    sustain: toPedalIntervals(track, trackEnd),
  }
}

function noteEnd(note: SongNote): number {
  return note.start + note.duration
}

/**
 * The file stores tempo changes in ticks. We keep both ticks and seconds, and
 * add the default tempo at the start when the file does not set one there.
 */
function toTempoChanges(midi: Midi): TempoChange[] {
  const tempos: TempoChange[] = midi.header.tempos.map((tempo) => ({
    time: midi.header.ticksToSeconds(tempo.ticks),
    ticks: tempo.ticks,
    bpm: tempo.bpm,
  }))

  if (tempos[0]?.ticks !== 0) {
    tempos.unshift({ time: 0, ticks: 0, bpm: DEFAULT_BPM })
  }
  return tempos
}

/**
 * A pedal sends values from 0 to 127 and @tonejs/midi scales them to 0..1.
 * As in most synthesizers, 64 or more (0.5 here) means "down". Files often
 * repeat "down" while the pedal is held, so only changes start or end an
 * interval. A pedal still down when the track ends is closed at that time.
 */
function toPedalIntervals(track: Track, trackEnd: number): PedalInterval[] {
  const events = [...(track.controlChanges[SUSTAIN_PEDAL] ?? [])].sort((a, b) => a.ticks - b.ticks)

  const intervals: PedalInterval[] = []
  let downAt: number | undefined

  for (const event of events) {
    const isDown = event.value >= 0.5
    if (isDown && downAt === undefined) {
      downAt = event.time
    } else if (!isDown && downAt !== undefined) {
      intervals.push({ start: downAt, end: event.time })
      downAt = undefined
    }
  }

  if (downAt !== undefined) {
    intervals.push({ start: downAt, end: Math.max(downAt, trackEnd) })
  }
  return intervals
}
