// @vitest-environment node
import { MAX_SPEED, MIN_SPEED, Transport } from './transport'

/** A clock that only moves when the test says so: no real waiting, no flaky tests. */
function setup(duration = 60) {
  const clock = { currentTime: 100 } // An AudioContext has often been running for a while.
  const transport = new Transport(clock, duration)
  const wait = (seconds: number) => {
    clock.currentTime += seconds
  }
  return { transport, wait }
}

describe('Transport', () => {
  it('starts paused at the beginning', () => {
    const { transport, wait } = setup()
    wait(5)
    expect(transport.isPlaying).toBe(false)
    expect(transport.position).toBe(0)
    expect(transport.speed).toBe(1)
  })

  describe('play and pause', () => {
    it('advances with the clock while playing', () => {
      const { transport, wait } = setup()
      transport.play()
      wait(2)
      expect(transport.isPlaying).toBe(true)
      expect(transport.position).toBe(2)
    })

    it('stays still while paused and resumes from the same place', () => {
      const { transport, wait } = setup()
      transport.play()
      wait(2)
      transport.pause()
      wait(10)
      expect(transport.isPlaying).toBe(false)
      expect(transport.position).toBe(2)

      transport.play()
      wait(3)
      expect(transport.position).toBe(5)
    })

    it('ignores play when it is already playing', () => {
      const { transport, wait } = setup()
      transport.play()
      wait(2)
      transport.play()
      wait(1)
      expect(transport.position).toBe(3)
    })
  })

  describe('end of the song', () => {
    it('stops at the duration', () => {
      const { transport, wait } = setup(10)
      transport.play()
      wait(15)
      expect(transport.position).toBe(10)
      expect(transport.isPlaying).toBe(false)
    })

    it('starts again from the beginning on play', () => {
      const { transport, wait } = setup(10)
      transport.play()
      wait(15)
      transport.play()
      wait(1)
      expect(transport.position).toBe(1)
    })

    it('stays stopped after seeking back', () => {
      const { transport, wait } = setup(10)
      transport.play()
      wait(15)
      transport.seek(4)
      wait(1)
      expect(transport.isPlaying).toBe(false)
      expect(transport.position).toBe(4)
    })

    it('never plays a song with no length', () => {
      const { transport } = setup(0)
      transport.play()
      expect(transport.isPlaying).toBe(false)
      expect(transport.position).toBe(0)
    })
  })

  describe('seek', () => {
    it('keeps playing from the new position', () => {
      const { transport, wait } = setup()
      transport.play()
      wait(2)
      transport.seek(30)
      wait(1)
      expect(transport.position).toBe(31)
    })

    it('stays paused when it was paused', () => {
      const { transport, wait } = setup()
      transport.seek(30)
      wait(1)
      expect(transport.position).toBe(30)
    })

    it.each([
      [-5, 0],
      [999, 60],
    ])('limits %s to %s, inside the song', (requested, expected) => {
      const { transport } = setup(60)
      transport.seek(requested)
      expect(transport.position).toBe(expected)
    })
  })

  describe('speed', () => {
    it.each([
      [MIN_SPEED, 1],
      [0.5, 2],
      [MAX_SPEED, 6],
    ])('at speed %s, 4 real seconds play %s seconds of song', (speed, expected) => {
      const { transport, wait } = setup()
      transport.setSpeed(speed)
      transport.play()
      wait(4)
      expect(transport.position).toBe(expected)
    })

    it('does not jump when the speed changes while playing', () => {
      const { transport, wait } = setup()
      transport.play()
      wait(10)
      transport.setSpeed(0.5)
      expect(transport.position).toBe(10)
      wait(4)
      expect(transport.position).toBe(12)
    })

    it.each([
      [0.1, MIN_SPEED],
      [3, MAX_SPEED],
    ])('limits %s to %s', (requested, expected) => {
      const { transport } = setup()
      transport.setSpeed(requested)
      expect(transport.speed).toBe(expected)
    })
  })

  it('rejects values that are not finite numbers', () => {
    const { transport } = setup()
    expect(() => transport.seek(NaN)).toThrow(RangeError)
    expect(() => transport.setSpeed(Infinity)).toThrow(RangeError)
    expect(() => setup(NaN)).toThrow(RangeError)
  })
})
