import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LangProvider } from './context/LangContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangProvider>
      <CartProvider>
        <App />
      </CartProvider>
    </LangProvider>
  </StrictMode>,
)
