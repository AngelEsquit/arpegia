import { useEffect, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'

interface FileDropZoneProps {
  onFile: (file: File) => void
}

/**
 * Lets the user drop a file or pick one. It only hands the File over: it does
 * not know about MIDI, so reading and errors stay in one place (App).
 */
export function FileDropZone({ onFile }: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)

  // By default the browser leaves the page to open a dropped file. Without
  // this, missing the zone by a few pixels would close the app.
  useEffect(() => {
    const preventDefault = (event: Event) => event.preventDefault()
    window.addEventListener('dragover', preventDefault)
    window.addEventListener('drop', preventDefault)
    return () => {
      window.removeEventListener('dragover', preventDefault)
      window.removeEventListener('drop', preventDefault)
    }
  }, [])

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) onFile(file)
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) onFile(file)
    // Without this, picking the same file twice would not fire "change" again.
    event.target.value = ''
  }

  // A label around a real file input works with mouse, keyboard and screen readers.
  return (
    <label
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex w-full max-w-md cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed p-10 text-center transition-colors focus-within:border-sky-400 hover:border-sky-400 ${
        isDragging ? 'border-sky-400 bg-sky-400/10' : 'border-slate-600'
      }`}
    >
      <span className="font-medium">Drop a MIDI file here or click to choose one</span>
      <span className="text-sm text-slate-400">Your file stays on this device.</span>
      <input
        type="file"
        accept=".mid,.midi,audio/midi"
        onChange={handleChange}
        className="sr-only"
      />
    </label>
  )
}
