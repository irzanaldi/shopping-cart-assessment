import { useCallback, useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header/Header.jsx'
import { SearchBar } from './components/SearchBar/SearchBar.jsx'
import { ProductGrid } from './components/ProductGrid/ProductGrid.jsx'
import { CartSidebar } from './components/CartSidebar/CartSidebar.jsx'
import { useCart } from './context/CartContext.jsx'
import { useToast } from './components/Toast/ToastProvider.jsx'
import { useDebounce } from './hooks/useDebounce.js'
import { fetchProducts } from './data/products.js'
import styles from './App.module.css'

export default function App() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)

  const { addItem } = useCart()
  const { notify } = useToast()
  const debouncedQuery = useDebounce(query, 300)

  // Load products from the (simulated) API, with proper error handling and
  // an AbortController so an in-flight request is cancelled on unmount.
  const load = useCallback(() => {
    const controller = new AbortController()
    setStatus('loading')
    setError('')
    fetchProducts({ signal: controller.signal })
      .then((data) => {
        setProducts(data)
        setStatus('ready')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError('商品載入失敗，請檢查網路連線後再試一次。')
        setStatus('error')
      })
    return controller
  }, [])

  useEffect(() => {
    const controller = load()
    return () => controller.abort()
  }, [load])

  // Filter against the DEBOUNCED query, memoised so we only recompute when
  // the product list or the debounced term actually changes.
  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => p.name.toLowerCase().includes(q))
  }, [products, debouncedQuery])

  const handleAdd = useCallback(
    (product) => {
      addItem(product, 1)
      notify(`已加入購物車：${product.name}`, 'success')
    },
    [addItem, notify],
  )

  return (
    <div className={styles.app}>
      <Header onOpenCart={() => setCartOpen(true)} />
      <main className={styles.main}>
        <SearchBar
          value={query}
          onChange={setQuery}
          resultCount={filtered.length}
        />
        <ProductGrid
          products={filtered}
          status={status}
          error={error}
          onAdd={handleAdd}
          onRetry={load}
          isSearching={debouncedQuery.trim().length > 0}
        />
      </main>
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  )
}
