import { createContext, useContext, useEffect, useMemo, useState } from 'react'

// The cart: [{ id: product slug, qty }], kept in localStorage so it survives a reload.
const KEY = 'kh-cart'
export const MAX_QTY = 99

const CartContext = createContext(null)

function readSaved() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(items) ? items.filter((i) => typeof i?.id === 'string' && i.qty > 0) : []
  } catch {
    return []
  }
}

const clamp = (n) => Math.max(1, Math.min(MAX_QTY, Math.floor(Number(n)) || 1))

export function CartProvider({ children }) {
  const [items, setItems] = useState(readSaved)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* storage unavailable */ }
  }, [items])

  // Keep tabs in step: adding in one tab updates the others.
  useEffect(() => {
    const onStorage = (e) => { if (e.key === KEY) setItems(readSaved()) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(() => ({
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    qtyOf: (id) => items.find((i) => i.id === id)?.qty ?? 0,
    add: (id, qty = 1) =>
      setItems((list) => {
        const found = list.find((i) => i.id === id)
        return found
          ? list.map((i) => (i.id === id ? { ...i, qty: clamp(i.qty + qty) } : i))
          : [...list, { id, qty: clamp(qty) }]
      }),
    setQty: (id, qty) => setItems((list) => list.map((i) => (i.id === id ? { ...i, qty: clamp(qty) } : i))),
    remove: (id) => setItems((list) => list.filter((i) => i.id !== id)),
    clear: () => setItems([]),
  }), [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
