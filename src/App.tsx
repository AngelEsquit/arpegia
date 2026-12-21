import { useRef, useState } from 'react'
import { isWebMidiSupported } from './core/midi-support'
import { MidiParseError, parseMidi } from './core/parse-midi'
import type { Song } from './core/song'
import { FileDropZone } from './ui/FileDropZone'
import { SongSummary } from './ui/SongSummary'

/** One value for the whole state, so "song and error at once" cannot happen. */
type LoadState =
  | { status: 'empty' }
  | { status: 'loaded'; song: Song; fileName: string }
  | { status: 'error'; message: string }

function App() {
  const midiSupported = isWebMidiSupported()
  const [state, setState] = useState<LoadState>({ status: 'empty' })
  const latestFile = useRef<File | null>(null)

  async function openFile(file: File) {
    latestFile.current = file
    let next: LoadState
    try {
      // The file is read here in the browser. Nothing is sent to a server.
      const song = parseMidi(new Uint8Array(await file.arrayBuffer()))
      next = { status: 'loaded', song, fileName: file.name }
    } catch (error) {
      const message =
        error instanceof MidiParseError
          ? `"${file.name}" is not a valid MIDI file. Choose a file that ends in .mid or .midi.`
          : `"${file.name}" could not be read. Try again.`
      next = { status: 'error', message }
    }
    // Reading takes time: ignore the result if the user already opened another file.
    if (latestFile.current === file) setState(next)
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 p-8 text-slate-100">
      <h1 className="text-5xl font-semibold tracking-tight">Arpegia</h1>
      <p className="max-w-md text-center text-slate-300">Practice piano with any MIDI file.</p>

      <FileDropZone onFile={openFile} />

      {state.status === 'error' && (
        <p role="alert" className="max-w-md text-center break-words text-red-400">
          {state.message}
        </p>
      )}
      {state.status === 'loaded' && <SongSummary song={state.song} fileName={state.fileName} />}

      <p role="status" className={midiSupported ? 'text-emerald-400' : 'text-amber-400'}>
        {midiSupported
          ? 'Your browser supports MIDI keyboards.'
          : 'Your browser does not support MIDI keyboards. Use Chrome, Edge or Firefox.'}
      </p>
    </main>
  )
}

export default App
