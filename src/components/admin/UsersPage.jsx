import { useCallback, useEffect, useState } from 'react'
import { T, useLang, useT } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'

const MIN_PASSWORD = 10
const ROLE = {
  owner: { sw: 'Mmiliki', en: 'Owner' },
  editor: { sw: 'Mhariri', en: 'Editor' },
}
const ROLE_HELP = {
  owner: { sw: 'Bidhaa, takwimu na wasimamizi', en: 'Products, analytics and admins' },
  editor: { sw: 'Bidhaa na takwimu tu', en: 'Products and analytics only' },
}

function Field({ label, error, children }) {
  return (
    <label>
      <span>{label}</span>
      {children}
      {error && <small className="pf-err">{error}</small>}
    </label>
  )
}

function NewUserForm({ onCreated, onCancel, onError }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  async function submit(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    setErrors({})
    try {
      const { users } = await api.createUser(f)
      onCreated(users, f.name)
    } catch (err) {
      setBusy(false)
      if (err.status === 422) setErrors(err.data.fields ?? { _: err.message })
      else onError(err)
    }
  }

  return (
    <form className="pf" onSubmit={submit}>
      <h2><T sw="Msimamizi mpya" en="New admin" /></h2>
      {errors._ && <p className="admin-note error" role="alert">{errors._}</p>}
      <div className="pf-row">
        <Field label={t({ sw: 'Jina kamili', en: 'Full name' })} error={errors.name}>
          <input name="name" required maxLength={100} autoComplete="off" />
        </Field>
        <Field label={t({ sw: 'Barua pepe', en: 'Email' })} error={errors.email}>
          <input name="email" type="email" required maxLength={190} autoComplete="off" />
        </Field>
      </div>
      <div className="pf-row">
        <Field label={t({ sw: `Nenosiri la mwanzo (herufi ${MIN_PASSWORD}+)`, en: `Starting password (${MIN_PASSWORD}+ characters)` })} error={errors.password}>
          <input name="password" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
        </Field>
        <Field label={t({ sw: 'Nafasi', en: 'Role' })} error={errors.role}>
          <select name="role" defaultValue="editor">
            {Object.keys(ROLE).map((r) => (
              <option key={r} value={r}>{t(ROLE[r])} – {t(ROLE_HELP[r])}</option>
            ))}
          </select>
        </Field>
      </div>
      <p className="small muted">
        <T sw="Mpe nenosiri hili kwa njia salama; anaweza kulibadilisha kwenye 'Akaunti yangu'." en="Share this password privately; they can change it under 'My account'." />
      </p>
      <div className="pf-actions">
        <button className="btn wa" type="submit" disabled={busy}>
          {busy ? <T sw="Inahifadhi…" en="Saving…" /> : <T sw="Ongeza msimamizi" en="Add admin" />}
        </button>
        <button className="btn ghost" type="button" onClick={onCancel} disabled={busy}>
          <T sw="Ghairi" en="Cancel" />
        </button>
      </div>
    </form>
  )
}

export default function UsersPage({ admin: me, onAuthError }) {
  const t = useT()
  const { lang } = useLang()
  const [users, setUsers] = useState(null)
  const [adding, setAdding] = useState(false)
  const [resetFor, setResetFor] = useState(null)
  const [notice, setNotice] = useState(null)
  const [error, setError] = useState(null)

  const guard = useCallback((err) => { onAuthError(err); setError(err.message) }, [onAuthError])

  useEffect(() => {
    api.users().then((r) => setUsers(r.users)).catch(guard)
  }, [guard])

  async function run(action, success) {
    setError(null)
    setNotice(null)
    try {
      const r = await action()
      setUsers(r.users)
      setNotice(success)
      return true
    } catch (err) {
      guard(err)
      return false
    }
  }

  const when = (s) =>
    s ? new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'sw-TZ', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(s.replace(' ', 'T'))) : t({ sw: 'Bado', en: 'Never' })

  async function resetPassword(e, u) {
    e.preventDefault()
    const password = new FormData(e.currentTarget).get('password')
    const ok = await run(() => api.updateUser(u.id, { password }), { sw: `Nenosiri la ${u.name} limebadilishwa.`, en: `${u.name}'s password was changed.` })
    if (ok) setResetFor(null)
  }

  function remove(u) {
    if (!window.confirm(t({ sw: `Futa akaunti ya ${u.name}?`, en: `Delete ${u.name}'s account?` }))) return
    run(() => api.deleteUser(u.id), { sw: `Akaunti ya ${u.name} imefutwa.`, en: `${u.name}'s account was deleted.` })
  }

  return (
    <>
      <div className="dash-head">
        <h1><T sw="Wasimamizi" en="Admins" /></h1>
        {!adding && (
          <button className="btn wa" type="button" onClick={() => { setNotice(null); setAdding(true) }}>
            + <T sw="Ongeza msimamizi" en="Add admin" />
          </button>
        )}
      </div>

      {error && <p className="admin-note error" role="alert">{error}</p>}
      {notice && <p className="admin-note" role="status">{t(notice)}</p>}

      {adding && (
        <NewUserForm
          onCancel={() => setAdding(false)}
          onError={guard}
          onCreated={(list, name) => {
            setUsers(list)
            setAdding(false)
            setNotice({ sw: `${name} ameongezwa.`, en: `${name} was added.` })
          }}
        />
      )}

      {!users && !error && <p className="muted"><T sw="Inapakia…" en="Loading…" /></p>}

      {users && (
        <ul className="dash-list users">
          {users.map((u) => {
            const self = u.id === me.id
            return (
              <li key={u.id} className={u.isActive ? '' : 'is-hidden'}>
                <div className="dash-info">
                  <b>
                    {u.name}
                    {self && <> <span className="pill"><T sw="Wewe" en="You" /></span></>}
                    {!u.isActive && <> <span className="pill"><T sw="Amezimwa" en="Deactivated" /></span></>}
                  </b>
                  <span>{u.email}</span>
                  <span>
                    <T sw="Aliingia mwisho:" en="Last login:" /> {when(u.lastLoginAt)}
                    {u.createdBy && <> · <T sw="Aliongezwa na" en="Added by" /> {u.createdBy}</>}
                  </span>
                </div>

                <div className="dash-actions">
                  <select
                    aria-label={t({ sw: `Nafasi ya ${u.name}`, en: `Role for ${u.name}` })}
                    value={u.role}
                    disabled={self}
                    onChange={(e) => run(() => api.updateUser(u.id, { role: e.target.value }), { sw: `Nafasi ya ${u.name} imebadilishwa.`, en: `${u.name}'s role was changed.` })}
                  >
                    {Object.keys(ROLE).map((r) => <option key={r} value={r}>{t(ROLE[r])}</option>)}
                  </select>
                  <button type="button" className="btn ghost" onClick={() => setResetFor(resetFor === u.id ? null : u.id)}>
                    <T sw="Badili nenosiri" en="Reset password" />
                  </button>
                  {!self && (
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => run(() => api.updateUser(u.id, { is_active: !u.isActive }), u.isActive
                        ? { sw: `${u.name} amezimwa na hawezi kuingia.`, en: `${u.name} was deactivated and can no longer log in.` }
                        : { sw: `${u.name} amewashwa tena.`, en: `${u.name} was reactivated.` })}
                    >
                      {u.isActive ? <T sw="Zima" en="Deactivate" /> : <T sw="Washa" en="Reactivate" />}
                    </button>
                  )}
                  {!self && (
                    <button type="button" className="btn ghost danger" onClick={() => remove(u)}>
                      <T sw="Futa" en="Delete" />
                    </button>
                  )}
                </div>

                {resetFor === u.id && (
                  <form className="user-reset" onSubmit={(e) => resetPassword(e, u)}>
                    <label>
                      <span><T sw={`Nenosiri jipya la ${u.name}`} en={`New password for ${u.name}`} /></span>
                      <input name="password" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
                    </label>
                    <button className="btn wa" type="submit"><T sw="Hifadhi" en="Save" /></button>
                  </form>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <p className="small muted">
        <strong>{t(ROLE.owner)}</strong>: {t(ROLE_HELP.owner)}. <strong>{t(ROLE.editor)}</strong>: {t(ROLE_HELP.editor)}.{' '}
        <T sw="Kuzima akaunti kunamtoa mtu mara moja." en="Deactivating an account logs that person out immediately." />
      </p>
    </>
  )
}
