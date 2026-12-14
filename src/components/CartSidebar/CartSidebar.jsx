import { useEffect, useState } from 'react'
import styles from './CartSidebar.module.css'
import { useCart } from '../../context/CartContext.jsx'
import { useToast } from '../Toast/ToastProvider.jsx'
import { CartItem } from '../CartItem/CartItem.jsx'
import { Modal } from '../Modal/Modal.jsx'
import { formatNT } from '../../utils/format.js'

/* ------------------------------------------------------------------ *
 * Slide-in cart panel.
 *
 * Owns two confirmation dialogs (remove item, checkout) and the simulated
 * checkout flow with a loading state. Reads/writes the cart through the
 * useCart store and reports results via toasts.
 * ------------------------------------------------------------------ */

export function CartSidebar({ open, onClose }) {
  const { items, totalItems, totalPrice, setQuantity, removeItem, clearCart } =
    useCart()
  const { notify } = useToast()

  const [pendingRemove, setPendingRemove] = useState(null) // item awaiting confirm
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkingOut, setCheckingOut] = useState(false)

  // Esc closes the panel; listener is removed on close/unmount.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const confirmRemove = () => {
    if (!pendingRemove) return
    removeItem(pendingRemove.product.id)
    notify(`已移除「${pendingRemove.product.name}」`, 'info')
    setPendingRemove(null)
  }

  const runCheckout = () => {
    setCheckingOut(true)
    // Simulated checkout API call with a loading state (the original had none).
    setTimeout(() => {
      setCheckingOut(false)
      setCheckoutOpen(false)
      clearCart()
      onClose()
      notify('結帳成功！感謝您的購買 🎉', 'success', 3000)
    }, 1500)
  }

  return (
    <>
      <div
        className={`${styles.backdrop} ${open ? styles.backdropOpen : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`${styles.sidebar} ${open ? styles.open : ''}`}
        aria-label="購物車"
        aria-hidden={!open}
      >
        <div className={styles.header}>
          <h2 className={styles.heading}>
            購物車
            {totalItems > 0 && <span className={styles.badge}>{totalItems}</span>}
          </h2>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="關閉購物車"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyEmoji} aria-hidden="true">
              🛒
            </p>
            <p>購物車是空的</p>
          </div>
        ) : (
          <div className={styles.list}>
            {items.map((item) => (
              <CartItem
                key={item.product.id}
                item={item}
                onQtyChange={setQuantity}
                onRemove={setPendingRemove}
              />
            ))}
          </div>
        )}

        <div className={styles.footer}>
          <div className={styles.totalRow}>
            <span>總計（{totalItems} 件）</span>
            <span className={styles.total}>{formatNT(totalPrice)}</span>
          </div>
          <button
            type="button"
            className={styles.checkout}
            onClick={() => setCheckoutOpen(true)}
            disabled={items.length === 0}
          >
            結帳
          </button>
        </div>
      </aside>

      {/* Dialog 1 — confirm removing a single item */}
      <Modal
        open={Boolean(pendingRemove)}
        title="移除商品"
        tone="danger"
        confirmText="移除"
        onConfirm={confirmRemove}
        onCancel={() => setPendingRemove(null)}
      >
        確定要將「{pendingRemove?.product.name}」從購物車移除嗎？
      </Modal>

      {/* Dialog 2 — confirm checkout (with loading state) */}
      <Modal
        open={checkoutOpen}
        title="確認結帳"
        confirmText="確認結帳"
        loading={checkingOut}
        onConfirm={runCheckout}
        onCancel={() => setCheckoutOpen(false)}
      >
        共 {totalItems} 件商品，應付金額 <strong>{formatNT(totalPrice)}</strong>
        。<br />
        確認要結帳嗎？
      </Modal>
    </>
  )
}
