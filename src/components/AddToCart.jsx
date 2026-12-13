import { T } from '../context/LangContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { trackAddToCart } from '../lib/track.js'
import { CartIcon } from './Icons.jsx'

/**
 * "Add to cart" button. Once the product is in the cart it becomes a link to the cart
 * showing how many are in it, so a second tap never adds by accident.
 */
export default function AddToCart({ product, qty = 1, className = '' }) {
  const { add, qtyOf } = useCart()
  const inCart = qtyOf(product.id)

  if (inCart) {
    return (
      <a className={`btn ghost green in-cart ${className}`} href="#/kikapu">
        ✓ <T sw={`Kikapuni (${inCart})`} en={`In cart (${inCart})`} />
      </a>
    )
  }

  return (
    <button
      type="button"
      className={`btn wa ${className}`}
      onClick={() => {
        add(product.id, qty)
        trackAddToCart(product.id)
      }}
    >
      <CartIcon size={18} /> <T sw="Weka kikapuni" en="Add to cart" />
    </button>
  )
}
