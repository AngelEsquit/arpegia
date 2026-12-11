import { isWebMidiSupported } from './midi-support'

describe('isWebMidiSupported', () => {
  it('returns true when the browser exposes requestMIDIAccess', () => {
    const nav = { requestMIDIAccess: () => Promise.resolve() } as unknown as Navigator
    expect(isWebMidiSupported(nav)).toBe(true)
  })

  it('returns false when the browser has no Web MIDI API', () => {
    expect(isWebMidiSupported({} as Navigator)).toBe(false)
  })

  it('returns false when there is no navigator', () => {
    expect(isWebMidiSupported(undefined)).toBe(false)
  })
})
