import { useState } from 'react'
import { T } from '../context/LangContext.jsx'

// Login form only. There is no backend yet, so submitting just shows a notice.
export default function AdminLogin() {
  const [sent, setSent] = useState(false)

  function submit(e) {
    e.preventDefault()
    setSent(true)
  }

  return (
    <main className="admin">
      <form className="admin-card" onSubmit={submit}>
        <img src="/logo.jpg" alt="" />
        <h1><T sw="Ingia kama msimamizi" en="Admin login" /></h1>

        <label>
          <span><T sw="Barua pepe" en="Email" /></span>
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          <span><T sw="Nenosiri" en="Password" /></span>
          <input type="password" name="password" autoComplete="current-password" required />
        </label>

        <button className="btn wa" type="submit">
          <T sw="Ingia" en="Log in" />
        </button>

        {sent && (
          <p className="admin-note" role="status">
            <T sw="Sehemu ya msimamizi bado haijaunganishwa." en="The admin area is not connected yet." />
          </p>
        )}

        <a className="admin-back" href="#top">
          <T sw="← Rudi kwenye tovuti" en="← Back to the site" />
        </a>
      </form>
    </main>
  )
}
