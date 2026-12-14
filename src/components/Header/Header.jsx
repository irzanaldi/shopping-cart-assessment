import styles from './Header.module.css'
import { useCart } from '../../context/CartContext.jsx'

export function Header({ onOpenCart }) {
  const { totalItems } = useCart()

  return (
    <header className={styles.header}>
      <h1 className={styles.logo}>精品商店</h1>
      <button
        type="button"
        className={styles.cart}
        onClick={onOpenCart}
        aria-label={`開啟購物車，目前 ${totalItems} 件商品`}
      >
        <span aria-hidden="true">🛒</span>
        <span className={styles.cartLabel}>購物車</span>
        {totalItems > 0 && <span className={styles.count}>{totalItems}</span>}
      </button>
    </header>
  )
}
