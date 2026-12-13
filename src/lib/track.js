// Cookie-free analytics for the public site. Events go to /api/track.php; failures are ignored.

function send(event) {
  try {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'sw'
    const body = JSON.stringify({ lang, ...event })
    // sendBeacon survives the page being left (e.g. tapping a WhatsApp link).
    if (!navigator.sendBeacon?.('/api/track.php', new Blob([body], { type: 'application/json' }))) {
      fetch('/api/track.php', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {})
    }
  } catch { /* analytics must never break the site */ }
}

let viewSent = false // React StrictMode runs effects twice in development; count the load once
export function trackPageView() {
  if (viewSent) return
  viewSent = true
  send({ type: 'page_view', ref: document.referrer || '' })
}

/** A WhatsApp contact opened from code rather than a link (e.g. the contact form). */
export const trackContact = () => send({ type: 'contact_click' })

/** Adding to the cart counts as an "Order" click for that product in the dashboard. */
export const trackAddToCart = (product) => send({ type: 'order_click', product })

/**
 * One listener for every WhatsApp link on the page: links with data-product count as
 * product orders, all others as general contact.
 */
export function trackWhatsAppClicks() {
  const onClick = (e) => {
    const a = e.target.closest?.('a[href^="https://wa.me/"]')
    if (!a) return
    const product = a.dataset.product
    send(product ? { type: 'order_click', product } : { type: 'contact_click' })
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
