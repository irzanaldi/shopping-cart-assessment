import styles from './ProductCard.module.css'
import { formatNT } from '../../utils/format.js'

export function ProductCard({ product, onAdd }) {
  return (
    <article className={styles.card}>
      <div className={styles.image} aria-hidden="true">
        <span className={styles.emoji}>{product.emoji}</span>
      </div>
      <h3 className={styles.title}>{product.name}</h3>
      <p className={styles.price}>{formatNT(product.price)}</p>
      <button
        type="button"
        className={styles.addBtn}
        onClick={() => onAdd(product)}
      >
        加入購物車
      </button>
    </article>
  )
}
