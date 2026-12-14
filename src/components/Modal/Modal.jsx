import { useEffect, useRef } from 'react'
import styles from './Modal.module.css'

/* ------------------------------------------------------------------ *
 * Reusable confirmation dialog.
 *
 * Powers both required dialogs: "remove item" (tone="danger") and
 * "confirm checkout". Accessible: role="dialog" + aria-modal, Esc to
 * cancel, backdrop click to cancel, focus moved to the confirm button,
 * and body scroll locked while open. All listeners are cleaned up.
 * ------------------------------------------------------------------ */

export function Modal({
  open,
  title,
  children,
  confirmText = '確認',
  cancelText = '取消',
  onConfirm,
  onCancel,
  tone = 'primary', // 'primary' | 'danger'
  loading = false,
  hideCancel = false,
}) {
  const confirmRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const onKey = (e) => {
      if (e.key === 'Escape' && !loading) onCancel?.()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    confirmRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div
      className={styles.backdrop}
      onMouseDown={() => !loading && onCancel?.()}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h3 id="modal-title" className={styles.title}>
          {title}
        </h3>
        <div className={styles.body}>{children}</div>
        <div className={styles.actions}>
          {!hideCancel && (
            <button
              type="button"
              className={styles.cancel}
              onClick={onCancel}
              disabled={loading}
            >
              {cancelText}
            </button>
          )}
          <button
            ref={confirmRef}
            type="button"
            className={`${styles.confirm} ${tone === 'danger' ? styles.danger : ''}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? '處理中…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
