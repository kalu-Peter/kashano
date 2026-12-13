import { useCallback, useEffect, useState } from 'react'
import { T, useLang } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'
import AdminLogin from '../AdminLogin.jsx'
import ThemeToggle from '../ThemeToggle.jsx'
import Overview from './Overview.jsx'
import ProductsPage from './ProductsPage.jsx'
import OrdersPage from './OrdersPage.jsx'
import ReviewsPage from './ReviewsPage.jsx'
import UsersPage from './UsersPage.jsx'
import AccountPage from './AccountPage.jsx'

const TABS = [
  { route: '', label: { sw: 'Muhtasari', en: 'Overview' } },
  { route: 'orders', label: { sw: 'Oda', en: 'Orders' } },
  { route: 'products', label: { sw: 'Bidhaa', en: 'Products' } },
  { route: 'reviews', label: { sw: 'Maoni', en: 'Reviews' } },
  { route: 'users', label: { sw: 'Wasimamizi', en: 'Admins' }, owner: true },
  { route: 'account', label: { sw: 'Akaunti yangu', en: 'My account' } },
]

// #/admin entry: checks the session, then shows the login form or the admin area.
// Sub-pages: #/admin, #/admin/orders, #/admin/products, #/admin/reviews, #/admin/users, #/admin/account
export default function Admin({ route }) {
  const { lang, toggle } = useLang()
  const [admin, setAdmin] = useState(undefined) // undefined = still checking

  useEffect(() => {
    api.me().then((r) => setAdmin(r.admin)).catch(() => setAdmin(null))
  }, [])

  // Pages call this with any API error; 401 means the session ended (expired or deactivated).
  const onAuthError = useCallback((err) => {
    if (err.status === 401) setAdmin(null)
  }, [])

  if (admin === undefined) {
    return (
      <main className="admin">
        <p className="admin-note" role="status"><T sw="Inapakia…" en="Loading…" /></p>
      </main>
    )
  }

  if (!admin) return <AdminLogin onLogin={setAdmin} />

  const tabs = TABS.filter((tab) => !tab.owner || admin.role === 'owner')
  const current = tabs.find((tab) => tab.route === route) ?? tabs[0]
  const page = { onAuthError, admin }

  async function logout() {
    await api.logout().catch(() => {})
    setAdmin(null)
  }

  return (
    <div className="dash">
      <header className="dash-bar">
        <div className="dash-wrap">
          <a className="brand" href="#top">
            <img src="/logo.jpg" alt="" />
            <span>Kashano<br /><small><T sw="Msimamizi" en="Admin" /></small></span>
          </a>
          <span className="dash-who">
            {admin.name}
            <small>{admin.role === 'owner' ? <T sw="Mmiliki" en="Owner" /> : <T sw="Mhariri" en="Editor" />}</small>
          </span>
          <button className="lang" type="button" onClick={toggle} aria-label="Language">
            {lang === 'sw' ? 'EN' : 'SW'}
          </button>
          <ThemeToggle />
          <button className="lang" type="button" onClick={logout}>
            <T sw="Toka" en="Log out" />
          </button>
        </div>
        <nav className="dash-wrap dash-tabs" aria-label="Admin">
          {tabs.map((tab) => (
            <a key={tab.route} href={`#/admin${tab.route ? `/${tab.route}` : ''}`} aria-current={tab === current ? 'page' : undefined}>
              {lang === 'en' ? tab.label.en : tab.label.sw}
            </a>
          ))}
        </nav>
      </header>

      <main className="dash-wrap dash-main">
        {current.route === '' && <Overview {...page} />}
        {current.route === 'orders' && <OrdersPage {...page} />}
        {current.route === 'products' && <ProductsPage {...page} />}
        {current.route === 'reviews' && <ReviewsPage {...page} />}
        {current.route === 'users' && <UsersPage {...page} />}
        {current.route === 'account' && <AccountPage {...page} />}
      </main>
    </div>
  )
}
