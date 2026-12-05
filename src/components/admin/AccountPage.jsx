import { useState } from 'react'
import { T, useT } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'

const MIN_PASSWORD = 10

export default function AccountPage({ admin, onAuthError }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    setDone(false)
    if (f.get('password') !== f.get('confirm')) {
      setErrors({ confirm: t({ sw: 'Manenosiri hayafanani.', en: "Passwords don't match." }) })
      return
    }
    setBusy(true)
    setErrors({})
    try {
      await api.changePassword(f.get('current'), f.get('password'))
      form.reset()
      setDone(true)
    } catch (err) {
      onAuthError(err)
      setErrors(err.data?.fields ?? { _: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="dash-head">
        <h1><T sw="Akaunti yangu" en="My account" /></h1>
      </div>

      <form className="pf narrow" onSubmit={submit}>
        <p className="muted" style={{ margin: 0 }}>{admin.name} · {admin.email}</p>
        <h2><T sw="Badili nenosiri" en="Change password" /></h2>
        {errors._ && <p className="admin-note error" role="alert">{errors._}</p>}
        {done && <p className="admin-note" role="status"><T sw="Nenosiri limebadilishwa." en="Your password was changed." /></p>}
        <label>
          <span><T sw="Nenosiri la sasa" en="Current password" /></span>
          <input name="current" type="password" required autoComplete="current-password" />
          {errors.current && <small className="pf-err">{errors.current}</small>}
        </label>
        <label>
          <span><T sw={`Nenosiri jipya (herufi ${MIN_PASSWORD}+)`} en={`New password (${MIN_PASSWORD}+ characters)`} /></span>
          <input name="password" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
          {errors.password && <small className="pf-err">{errors.password}</small>}
        </label>
        <label>
          <span><T sw="Rudia nenosiri jipya" en="Repeat new password" /></span>
          <input name="confirm" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
          {errors.confirm && <small className="pf-err">{errors.confirm}</small>}
        </label>
        <div className="pf-actions">
          <button className="btn wa" type="submit" disabled={busy}>
            {busy ? <T sw="Inahifadhi…" en="Saving…" /> : <T sw="Badili nenosiri" en="Change password" />}
          </button>
        </div>
      </form>
    </>
  )
}
