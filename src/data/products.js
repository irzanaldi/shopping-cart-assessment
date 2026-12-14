// Product catalog (same items as the original assessment page) plus a
// *simulated* async API so the loading / error / retry states are real
// rather than cosmetic.

const CATALOG = [
  { id: 1, name: '無線藍牙耳機', price: 2999, emoji: '🎧' },
  { id: 2, name: '智慧手錶', price: 8999, emoji: '⌚' },
  { id: 3, name: '便攜式充電器', price: 1299, emoji: '🔋' },
  { id: 4, name: '無線滑鼠', price: 899, emoji: '🖱️' },
  { id: 5, name: '機械鍵盤', price: 3999, emoji: '⌨️' },
  { id: 6, name: '網路攝影機', price: 2199, emoji: '📷' },
  { id: 7, name: 'USB隨身碟', price: 599, emoji: '💾' },
  { id: 8, name: '桌面擴音器', price: 1599, emoji: '🔊' },
]

// Flip to e.g. 0.3 to exercise the error / retry UI (defaults to never fail).
const FAIL_RATE = 0

/**
 * Simulate `fetch('/api/products')`. Resolves with the catalog after a short
 * delay, supports AbortController for cleanup, and can reject to demonstrate
 * error handling.
 *
 * @param {{ signal?: AbortSignal }} [opts]
 * @returns {Promise<typeof CATALOG>}
 */
export function fetchProducts({ signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }

    const timer = setTimeout(() => {
      if (Math.random() < FAIL_RATE) {
        reject(new Error('Network error'))
      } else {
        resolve(CATALOG)
      }
    }, 900)

    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}
