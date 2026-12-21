/** Formats seconds as minutes and seconds, such as 83.4 -> "1:23". */
export function formatDuration(seconds: number): string {
  // Round first, so 59.6 becomes "1:00" and never "0:60".
  const total = Math.round(seconds)
  const minutes = Math.floor(total / 60)
  return `${minutes}:${String(total % 60).padStart(2, '0')}`
}
