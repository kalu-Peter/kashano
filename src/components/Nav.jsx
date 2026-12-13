import { useEffect, useRef, useState } from 'react'
import { T, useLang, useT } from '../context/LangContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { CartIcon } from './Icons.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const links = [
  { href: '#kuhusu', sw: 'Kuhusu', en: 'About' },
  { href: '#/bidhaa', sw: 'Bidhaa', en: 'Products' },
  { href: '#huduma', sw: 'Huduma', en: 'Services' },
  { href: '#/mawasiliano', sw: 'Mawasiliano', en: 'Contact' },
]

export default function Nav({ hash = '' }) {
  const { toggle } = useLang()
  const t = useT()
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  const navRef = useRef(null)
  const buttonRef = useRef(null)

  // Close the mobile menu on navigation, on Escape, and when tapping outside it.
  useEffect(() => setOpen(false), [hash])
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onClick = (e) => { if (!navRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [open])

  const current = (href) => href.startsWith('#/') && hash.startsWith(href)

  return (
    <nav className={`nav${open ? ' is-open' : ''}`} aria-label="Main" ref={navRef}>
      <div className="wrap">
        <a className="brand" href="#top">
          <img src="/logo.jpg" alt="Nembo ya Kashano Ndaro" />
          <span>
            Kashano
            <br />
            <small>Herbal Medicine Centre</small>
          </span>
        </a>

        <button
          ref={buttonRef}
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="main-menu"
          aria-label={open ? t({ sw: 'Funga menyu', en: 'Close menu' }) : t({ sw: 'Fungua menyu', en: 'Open menu' })}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="menu-icon" aria-hidden="true"><i /><i /><i /></span>
          <span className="menu-label"><T sw="Menyu" en="Menu" /></span>
        </button>

        <div className="menu" id="main-menu">
          <div className="links">
            {links.map((l) => (
              <a key={l.href} href={l.href} aria-current={current(l.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                <T sw={l.sw} en={l.en} />
              </a>
            ))}
          </div>
          <div className="menu-actions">
            <button className="lang" type="button" onClick={toggle} aria-label="Change language">
              <T sw="English" en="Kiswahili" />
            </button>
            <ThemeToggle />
            <a className="lang admin-btn" href="#/admin">
              <T sw="Msimamizi" en="Admin" />
            </a>
          </div>
        </div>

        <a
          className="cart-link"
          href="#/kikapu"
          aria-current={hash === '#/kikapu' ? 'page' : undefined}
          aria-label={t({ sw: `Kikapu, bidhaa ${count}`, en: `Cart, ${count} ${count === 1 ? 'item' : 'items'}` })}
        >
          <CartIcon />
          {count > 0 && <span className="cart-count" aria-hidden="true">{count > 99 ? '99+' : count}</span>}
        </a>
      </div>
    </nav>
  )
}
