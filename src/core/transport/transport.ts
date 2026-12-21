/**
 * Anything that counts seconds forward. An AudioContext already has this shape,
 * so the app can pass one in, while tests pass a plain object they control.
 */
export interface ClockSource {
  readonly currentTime: number
}

/** Playback speed limits, where 1 is the song's own tempo. */
export const MIN_SPEED = 0.25
export const MAX_SPEED = 1.5

/**
 * The master clock: it answers "where in the song are we right now?". The piano
 * roll and the audio both ask it, so what you see and hear stays together.
 *
 * It has no timer. It remembers one point, the anchor ("the song was at
 * position P when the clock said T"), and works out the rest from the clock.
 * Adding up small steps on every frame would drift; this cannot.
 */
export class Transport {
  readonly duration: number
  readonly #clock: ClockSource
  #anchorPosition = 0
  #anchorTime = 0
  #speed = 1
  #running = false

  constructor(clock: ClockSource, duration: number) {
    assertFinite('duration', duration)
    this.#clock = clock
    this.duration = Math.max(0, duration)
  }

  /** Seconds into the song at its original tempo, the same unit as Song times. */
  get position(): number {
    if (!this.#running) return this.#anchorPosition
    const elapsed = this.#clock.currentTime - this.#anchorTime
    return clamp(this.#anchorPosition + elapsed * this.#speed, 0, this.duration)
  }

  /** False when paused and also once the song reaches its end. */
  get isPlaying(): boolean {
    return this.#running && this.position < this.duration
  }

  get speed(): number {
    return this.#speed
  }

  /** Starts or resumes. At the end of the song, it starts again from the beginning. */
  play(): void {
    if (this.isPlaying) return
    this.#moveAnchor(this.position >= this.duration ? 0 : this.position)
    this.#running = true
  }

  pause(): void {
    this.#moveAnchor(this.position)
    this.#running = false
  }

  /** Jumps to a position in seconds. It keeps playing if it was playing. */
  seek(position: number): void {
    assertFinite('position', position)
    this.#running = this.isPlaying
    this.#moveAnchor(clamp(position, 0, this.duration))
  }

  /** Changes the speed from the current position on, within the limits. */
  setSpeed(speed: number): void {
    assertFinite('speed', speed)
    this.#running = this.isPlaying
    // The time already played used the old speed, so save the position first.
    this.#moveAnchor(this.position)
    this.#speed = clamp(speed, MIN_SPEED, MAX_SPEED)
  }

  #moveAnchor(position: number): void {
    this.#anchorPosition = position
    this.#anchorTime = this.#clock.currentTime
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** NaN would silently break every later calculation, so fail right away. */
function assertFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Transport ${name} must be a finite number, got ${value}.`)
  }
}
