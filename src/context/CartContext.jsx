import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from 'react'

/* ------------------------------------------------------------------ *
 * Cart state management.
 *
 * A Context + useReducer store is the "state management tool" for this
 * app: a single source of truth for the cart, a pure reducer for all
 * mutations, and a typed-ish action API exposed through the useCart hook.
 * Keeping the reducer pure makes the quantity logic trivial to reason
 * about and test.
 * ------------------------------------------------------------------ */

const CartContext = createContext(null)

const MAX_QTY = 99
const initialState = { items: [] } // items: [{ product, quantity }]

/**
 * Coerce any incoming value to a safe integer quantity in [1, MAX_QTY].
 *
 * This is the core fix for "quantity couldn't update by multiples": a value
 * typed into an <input> arrives as a *string*, so the original `q += change`
 * style code produced string concatenation ("1" + 1 -> "11") or NaN. We parse
 * once, floor it, and clamp — so quantities can be set to any multiple safely.
 */
function clampQty(value) {
  const n = Math.floor(Number(value))
  if (!Number.isFinite(n)) return 1
  return Math.min(MAX_QTY, Math.max(1, n))
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const { product, quantity = 1 } = action
      const existing = state.items.find((i) => i.product.id === product.id)
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: clampQty(i.quantity + quantity) }
              : i,
          ),
        }
      }
      return {
        items: [...state.items, { product, quantity: clampQty(quantity) }],
      }
    }

    case 'SET_QTY': {
      return {
        items: state.items.map((i) =>
          i.product.id === action.id
            ? { ...i, quantity: clampQty(action.quantity) }
            : i,
        ),
      }
    }

    case 'REMOVE':
      return { items: state.items.filter((i) => i.product.id !== action.id) }

    case 'CLEAR':
      return initialState

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Stable action creators (never re-created -> safe as effect/callback deps).
  const addItem = useCallback(
    (product, quantity = 1) => dispatch({ type: 'ADD', product, quantity }),
    [],
  )
  const setQuantity = useCallback(
    (id, quantity) => dispatch({ type: 'SET_QTY', id, quantity }),
    [],
  )
  const removeItem = useCallback((id) => dispatch({ type: 'REMOVE', id }), [])
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR' }), [])

  // Derived totals, memoised so consumers only recompute when items change.
  const totalItems = useMemo(
    () => state.items.reduce((sum, i) => sum + i.quantity, 0),
    [state.items],
  )
  const totalPrice = useMemo(
    () => state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    [state.items],
  )

  const value = useMemo(
    () => ({
      items: state.items,
      totalItems,
      totalPrice,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [state.items, totalItems, totalPrice, addItem, setQuantity, removeItem, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/** Access the cart store. Throws if used outside <CartProvider>. */
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within <CartProvider>')
  return ctx
}
