import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('shows the app name', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Arpegia' })).toBeInTheDocument()
  })

  it('tells the user when the browser has no Web MIDI support', () => {
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('does not support MIDI keyboards')
  })
})
