import styles from './SearchBar.module.css'

/**
 * Controlled search input. The parent owns the query string and debounces it
 * before filtering, so this component stays dumb and reusable.
 */
export function SearchBar({ value, onChange, resultCount }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.inputWrap}>
        <span className={styles.icon} aria-hidden="true">
          🔍
        </span>
        <input
          type="search"
          className={styles.input}
          placeholder="搜尋商品名稱…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="搜尋商品"
        />
        {value && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => onChange('')}
            aria-label="清除搜尋"
          >
            ×
          </button>
        )}
      </div>
      {value.trim() && (
        <p className={styles.count}>找到 {resultCount} 件商品</p>
      )}
    </div>
  )
}
