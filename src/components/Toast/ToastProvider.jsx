import { createContext, useCallback, useContext, useRef, useState } from 'react'
import styles from './Toast.module.css'

/* ------------------------------------------------------------------ *
 * Toast notifications.
 *
 * Exposes `notify(message, type?, duration?)` via context. Used to give the
 * user feedback the original page lacked — e.g. "added to cart". Rendered in
 * an aria-live region so screen readers announce it.
 * ------------------------------------------------------------------ */

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const notify = useCallback((message, type = 'success', duration = 2200) => {
    const id = ++idRef.current
    setToasts((list) => [...list, { id, message, type }])
    setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id))
    }, duration)
  }, [])

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className={styles.container} role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`${styles.toast} ${styles[t.type]}`}>
            <span className={styles.icon} aria-hidden="true">
              {t.type === 'success' ? '✓' : 'i'}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

/** Access the toast notifier. Throws if used outside <ToastProvider>. */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>')
  return ctx
}
