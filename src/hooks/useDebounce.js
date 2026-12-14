import { useEffect, useState } from 'react'

/**
 * Custom hook: returns a debounced copy of `value` that only updates after
 * `delay` ms with no further changes.
 *
 * Fixes the original "search re-renders on every keystroke" problem — the
 * product list is filtered against the debounced value, not the raw input.
 * The cleanup function clears the pending timer, so there is no leak and no
 * stale update (also addresses the original "no cleanup of listeners/timers").
 *
 * @template T
 * @param {T} value
 * @param {number} [delay=300]
 * @returns {T}
 */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}
