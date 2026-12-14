import styles from './CartItem.module.css'
import { formatNT } from '../../utils/format.js'
import { QuantityInput } from '../QuantityInput/QuantityInput.jsx'

export function CartItem({ item, onQtyChange, onRemove }) {
  const { product, quantity } = item

  return (
    <div className={styles.item}>
      <div className={styles.image} aria-hidden="true">
        {product.emoji}
      </div>

      <div className={styles.details}>
        <p className={styles.title}>{product.name}</p>
        <p className={styles.price}>{formatNT(product.price)}</p>
        <QuantityInput
          value={quantity}
          onChange={(q) => onQtyChange(product.id, q)}
        />
      </div>

      <div className={styles.right}>
        <button
          type="button"
          className={styles.remove}
          onClick={() => onRemove(item)}
          aria-label={`移除 ${product.name}`}
          title="移除商品"
        >
          🗑
        </button>
        <p className={styles.subtotal}>{formatNT(product.price * quantity)}</p>
      </div>
    </div>
  )
}
