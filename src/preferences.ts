// Some browsers deny persistent storage for local files or private windows.
export function readPreference(key: string) {
  try {
    return localStorage.getItem('bandar.' + key)
  } catch {
    return null
  }
}
export function preference(key: string, value: string) {
  try {
    localStorage.setItem('bandar.' + key, value)
  } catch {
    /* Settings remain available in memory. */
  }
}
