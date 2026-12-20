/**
 * The Song model is Arpegia's own view of a piece of music. The rest of the app
 * (piano roll, audio, practice mode) reads a Song and never a MIDI library
 * object, so the library can change without touching those parts.
 *
 * All times are in seconds from the start of the song, already adjusted for
 * tempo changes.
 */
export interface Song {
  /** Name stored in the file, or an empty string. */
  name: string
  /** Time in seconds when the last note ends. */
  duration: number
  /** Ticks per quarter note, the file's time resolution. */
  ppq: number
  /** Tempo changes in order. The first one is always at time 0. */
  tempos: TempoChange[]
  /** Tracks that have at least one note. */
  tracks: SongTrack[]
}

export interface TempoChange {
  /** Seconds from the start. */
  time: number
  /** Position in ticks, useful to line up with bars and beats. */
  ticks: number
  /** Beats (quarter notes) per minute. */
  bpm: number
}

export interface SongTrack {
  /** Track name from the file, or an empty string. */
  name: string
  /** MIDI channel, 0 to 15. Channel 9 is drums in General MIDI. */
  channel: number
  /** General MIDI instrument name, such as "acoustic grand piano". */
  instrument: string
  /** True for drum tracks, which practice mode should skip. */
  isPercussion: boolean
  /** Notes sorted by start time, then by pitch. */
  notes: SongNote[]
  /** Times when the sustain pedal (CC64) is held down, in order. */
  sustain: PedalInterval[]
}

export interface SongNote {
  /** MIDI note number, 0 to 127. Middle C (C4) is 60. */
  pitch: number
  /** Seconds from the start of the song. */
  start: number
  /** Seconds the key is held, without the sustain pedal. */
  duration: number
  /** How hard the key was struck, from 0 to 1. */
  velocity: number
}

export interface PedalInterval {
  /** Seconds when the pedal goes down. */
  start: number
  /** Seconds when the pedal comes up. */
  end: number
}
