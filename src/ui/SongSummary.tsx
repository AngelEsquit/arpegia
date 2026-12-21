import { formatDuration } from '../core/format-duration'
import type { Song } from '../core/song'

interface SongSummaryProps {
  song: Song
  /** Shown when the MIDI file has no name inside. */
  fileName: string
}

export function SongSummary({ song, fileName }: SongSummaryProps) {
  return (
    <section aria-labelledby="song-title" className="w-full max-w-md">
      <h2 id="song-title" className="text-2xl font-semibold break-words">
        {song.name || fileName}
      </h2>
      <p className="text-slate-300">Length: {formatDuration(song.duration)}</p>

      {song.tracks.length === 0 ? (
        <p className="mt-4 text-amber-400">This file has no notes to play.</p>
      ) : (
        <ul aria-label="Tracks" className="mt-4 divide-y divide-slate-800">
          {song.tracks.map((track, index) => (
            // Tracks have no id and names can repeat. The list never reorders, so the index is safe.
            <li key={index} className="flex justify-between gap-4 py-2">
              <span className="min-w-0 break-words">
                {track.name || `Track ${index + 1}`}
                <span className="block text-sm text-slate-400">{track.instrument}</span>
              </span>
              <span className="shrink-0 text-slate-300">
                {track.notes.length} {track.notes.length === 1 ? 'note' : 'notes'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
