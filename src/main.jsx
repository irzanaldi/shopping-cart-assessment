import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { ToastProvider } from './components/Toast/ToastProvider.jsx'
import './index.css'

// Provider order: Toast (outermost) → Cart → App.
// Cart actions can trigger toasts, so Toast must wrap Cart.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <CartProvider>
        <App />
      </CartProvider>
    </ToastProvider>
  </StrictMode>,
)
