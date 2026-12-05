import { useState } from 'react'
import { T, useT } from '../context/LangContext.jsx'
import { api } from '../lib/api.js'

const MESSAGES = {
  bad_credentials: { sw: 'Barua pepe au nenosiri si sahihi.', en: 'Wrong email or password.' },
  throttled: { sw: 'Majaribio mengi mno. Jaribu tena baada ya dakika 15.', en: 'Too many attempts. Try again in 15 minutes.' },
  offline: { sw: 'Imeshindikana kufikia seva. Jaribu tena.', en: 'Could not reach the server. Try again.' },
}

export default function AdminLogin({ onLogin }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    setError(null)
    try {
      const { admin } = await api.login(f.get('email'), f.get('password'))
      onLogin(admin)
    } catch (err) {
      setError(MESSAGES[err.data?.code] ?? (err.status ? err.message : MESSAGES.offline))
      setBusy(false)
    }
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

        <button className="btn wa" type="submit" disabled={busy}>
          {busy ? <T sw="Inaingia…" en="Logging in…" /> : <T sw="Ingia" en="Log in" />}
        </button>

        {error && (
          <p className="admin-note error" role="alert">{t(error)}</p>
        )}

        <a className="admin-back" href="#top">
          <T sw="← Rudi kwenye tovuti" en="← Back to the site" />
        </a>
      </form>
    </main>
  )
}
