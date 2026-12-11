import { isWebMidiSupported } from './core/midi-support'

function App() {
  const midiSupported = isWebMidiSupported()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 p-8 text-slate-100">
      <h1 className="text-5xl font-semibold tracking-tight">Arpegia</h1>
      <p className="max-w-md text-center text-slate-300">
        Practice piano with any MIDI file. Coming soon.
      </p>
      <p role="status" className={midiSupported ? 'text-emerald-400' : 'text-amber-400'}>
        {midiSupported
          ? 'Your browser supports MIDI keyboards.'
          : 'Your browser does not support MIDI keyboards. Use Chrome, Edge or Firefox.'}
      </p>
    </main>
  )
}

export default App
