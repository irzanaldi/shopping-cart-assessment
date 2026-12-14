import { ProductCard } from '../ProductCard/ProductCard.jsx'
import { Spinner } from '../Spinner/Spinner.jsx'
import styles from './ProductGrid.module.css'

/**
 * Renders the product list and owns every data state the original page
 * ignored: loading, error (+retry), empty search result, and the grid.
 */
export function ProductGrid({
  products,
  status, // 'loading' | 'ready' | 'error'
  error,
  onAdd,
  onRetry,
  isSearching,
}) {
  if (status === 'loading') {
    return (
      <div className={styles.state}>
        <Spinner />
        <p>載入商品中…</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={styles.state}>
        <p className={styles.errorTitle}>😕 無法載入商品</p>
        <p className={styles.errorMsg}>{error}</p>
        <button type="button" className={styles.retry} onClick={onRetry}>
          重新載入
        </button>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className={styles.state}>
        <p className={styles.emptyEmoji} aria-hidden="true">
          {isSearching ? '🔍' : '📦'}
        </p>
        <p>{isSearching ? '找不到符合的商品' : '目前沒有商品'}</p>
      </div>
    )
  }

  return (
    <div className={styles.grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onAdd={onAdd} />
      ))}
    </div>
  )
}
