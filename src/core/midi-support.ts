/**
 * Live MIDI input relies on the Web MIDI API, which Chrome, Edge and Firefox
 * support and Safari does not. The UI uses this check to explain why a
 * keyboard cannot be connected instead of failing silently.
 */
export function isWebMidiSupported(nav: Navigator | undefined = globalThis.navigator): boolean {
  return typeof nav?.requestMIDIAccess === 'function'
}
