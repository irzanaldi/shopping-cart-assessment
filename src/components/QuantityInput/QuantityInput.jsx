import { useEffect, useState } from 'react'
import styles from './QuantityInput.module.css'

/* ------------------------------------------------------------------ *
 * Quantity stepper WITH direct numeric entry.
 *
 * This is the UI half of the "quantity couldn't update by multiples" fix.
 * The original only allowed +/- 1 at a time. Here the user can type any
 * number (e.g. 12) and it commits as a clamped integer. A local `draft`
 * string lets the field be briefly empty/partial while typing; `commit`
 * parses + clamps on change, Enter and blur. The reducer (clampQty) is the
 * second line of defence against bad values.
 * ------------------------------------------------------------------ */

export function QuantityInput({ value, min = 1, max = 99, onChange }) {
  const [draft, setDraft] = useState(String(value))

  // Keep the field in sync when quantity changes elsewhere (e.g. +/- buttons).
  useEffect(() => {
    setDraft(String(value))
  }, [value])

  const commit = (raw) => {
    const n = Math.floor(Number(raw))
    if (!Number.isFinite(n)) {
      setDraft(String(value)) // revert junk like "" or "abc"
      return
    }
    const clamped = Math.min(max, Math.max(min, n))
    onChange(clamped)
    setDraft(String(clamped))
  }

  return (
    <div className={styles.controls}>
      <button
        type="button"
        className={styles.btn}
        onClick={() => commit(value - 1)}
        disabled={value <= min}
        aria-label="減少數量"
      >
        −
      </button>
      <input
        className={styles.input}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(e.currentTarget.value)
        }}
        aria-label="數量"
      />
      <button
        type="button"
        className={styles.btn}
        onClick={() => commit(value + 1)}
        disabled={value >= max}
        aria-label="增加數量"
      >
        +
      </button>
    </div>
  )
}
