import { readFileSync } from 'node:fs'
import { createEvent, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

// Vitest runs from the project root, so this path starts there.
function midiFile(fixture: string, name = fixture): File {
  return new File([new Uint8Array(readFileSync(`tests/fixtures/${fixture}`))], name)
}

const textFile = () => new File(['just some text'], 'notes.txt', { type: 'text/plain' })
const input = () => screen.getByLabelText(/drop a midi file/i)
const dropZone = () => screen.getByText(/drop a midi file/i)

describe('App', () => {
  it('shows the app name', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Arpegia' })).toBeInTheDocument()
  })

  it('tells the user when the browser has no Web MIDI support', () => {
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('does not support MIDI keyboards')
  })

  it('shows the tracks and length of a file the user picks', async () => {
    render(<App />)
    await userEvent.upload(input(), midiFile('format-1.mid'))

    const tracks = await screen.findByRole('list', { name: 'Tracks' })
    const [right, left] = within(tracks).getAllByRole('listitem')
    expect(right).toHaveTextContent('Right hand')
    expect(right).toHaveTextContent('2 notes')
    expect(left).toHaveTextContent('Left hand')
    expect(left).toHaveTextContent('1 note')
    expect(screen.getByText('Length: 0:01')).toBeInTheDocument()
  })

  it('opens a file the user drops', async () => {
    render(<App />)
    fireEvent.drop(dropZone(), { dataTransfer: { files: [midiFile('format-0.mid')] } })
    expect(await screen.findByRole('heading', { name: 'Format 0 demo' })).toBeInTheDocument()
  })

  it('uses the file name and a track number when the file has no names', async () => {
    render(<App />)
    await userEvent.upload(input(), midiFile('no-tempo.mid', 'my-song.mid'))
    expect(await screen.findByRole('heading', { name: 'my-song.mid' })).toBeInTheDocument()
    expect(screen.getByText('Track 1')).toBeInTheDocument()
  })

  it('shows a clear error for a file that is not MIDI', async () => {
    render(<App />)
    // Dropping skips the file picker's filter, so any kind of file can arrive this way.
    fireEvent.drop(dropZone(), { dataTransfer: { files: [textFile()] } })
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '"notes.txt" is not a valid MIDI file',
    )
  })

  it('replaces the error once a valid file is opened', async () => {
    render(<App />)
    fireEvent.drop(dropZone(), { dataTransfer: { files: [textFile()] } })
    await screen.findByRole('alert')

    await userEvent.upload(input(), midiFile('format-0.mid'))
    expect(await screen.findByRole('heading', { name: 'Format 0 demo' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('says the file could not be read when reading fails', async () => {
    render(<App />)
    const file = midiFile('format-0.mid')
    file.arrayBuffer = () => Promise.reject(new Error('disk error'))
    await userEvent.upload(input(), file)
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be read')
  })

  it('keeps the last file opened when an earlier one finishes reading later', async () => {
    render(<App />)
    const slow = midiFile('format-1.mid', 'slow.mid')
    const slowBytes = await slow.arrayBuffer()
    let finishSlow: (bytes: ArrayBuffer) => void = () => {}
    slow.arrayBuffer = () => new Promise((resolve) => (finishSlow = resolve))

    await userEvent.upload(input(), slow)
    await userEvent.upload(input(), midiFile('format-0.mid'))
    await screen.findByRole('heading', { name: 'Format 0 demo' })

    finishSlow(slowBytes)
    await new Promise((resolve) => setTimeout(resolve))
    expect(screen.getByRole('heading', { name: 'Format 0 demo' })).toBeInTheDocument()
  })

  it('stops the browser from leaving the page when a file is dropped outside the zone', () => {
    render(<App />)
    const drop = createEvent.drop(document.body)
    fireEvent(document.body, drop)
    expect(drop.defaultPrevented).toBe(true)
  })
})
