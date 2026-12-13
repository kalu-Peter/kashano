import { useEffect, useState } from 'react'
import { T, useLang, useT } from '../context/LangContext.jsx'
import { api } from '../lib/api.js'

const RATING_WORDS = {
  1: { sw: 'Mbaya', en: 'Poor' },
  2: { sw: 'Hafifu', en: 'Fair' },
  3: { sw: 'Wastani', en: 'Good' },
  4: { sw: 'Nzuri sana', en: 'Very good' },
  5: { sw: 'Bora kabisa', en: 'Excellent' },
}

const FIELD_ERRORS = {
  rating: { sw: 'Chagua nyota.', en: 'Choose a star rating.' },
  name: { sw: 'Andika jina lako.', en: 'Enter your name.' },
  body: { sw: 'Andika angalau herufi 10.', en: 'Write at least 10 characters.' },
}

/** Read-only stars; `value` may be a decimal (e.g. 4.3). */
export function Stars({ value, size = 18 }) {
  const t = useT()
  const pct = Math.max(0, Math.min(5, value)) / 5 * 100
  return (
    <span
      className="stars"
      style={{ '--fill': `${pct}%`, fontSize: size }}
      role="img"
      aria-label={t({ sw: `Nyota ${value} kati ya 5`, en: `${value} out of 5 stars` })}
    >
      ★★★★★
    </span>
  )
}

function StarPicker({ value, onChange, invalid }) {
  const t = useT()
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <fieldset className="star-pick" aria-invalid={invalid || undefined} aria-describedby={invalid ? 'rv-rating-err' : undefined}>
      <legend><T sw="Ukadiriaji wako" en="Your rating" /></legend>
      <div className="star-pick-row" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= shown ? 'on' : undefined} onMouseEnter={() => setHover(n)}>
            <input
              type="radio"
              name="rv-rating"
              id={n === 1 ? 'rv-rating' : undefined}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="visually-hidden"
            />
            <span aria-hidden="true">★</span>
            <span className="visually-hidden">{t({ sw: `Nyota ${n}`, en: `${n} star${n > 1 ? 's' : ''}` })}</span>
          </label>
        ))}
        <span className="star-pick-word" aria-hidden="true">{shown ? t(RATING_WORDS[shown]) : ''}</span>
      </div>
    </fieldset>
  )
}

function ReviewForm({ product, onDone, onCancel }) {
  const t = useT()
  const { lang } = useLang()
  const [form, setForm] = useState({ rating: 0, name: '', location: '', body: '', website: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | failed | limited | unavailable

  const set = (k) => (e) => {
    const v = typeof e === 'number' ? e : e.target.value
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  async function submit(e) {
    e.preventDefault()
    const missing = {}
    if (!form.rating) missing.rating = true
    if (!form.name.trim()) missing.name = true
    if (form.body.trim().length < 10) missing.body = true
    if (Object.keys(missing).length) {
      setErrors(missing)
      document.getElementById(`rv-${Object.keys(missing)[0]}`)?.focus()
      return
    }

    setStatus('sending')
    try {
      await api.addReview({ ...form, product: product.id, lang })
      onDone()
    } catch (err) {
      if (err.status === 422 && err.data?.fields) {
        const f = err.data.fields
        setErrors(Object.fromEntries(Object.keys(f).filter((k) => k in FIELD_ERRORS).map((k) => [k, true])))
        setStatus(f.product ? 'unavailable' : 'idle')
      } else {
        setStatus(err.status === 429 ? 'limited' : 'failed')
      }
    }
  }

  const sending = status === 'sending'
  const err = (k) => errors[k] && <small className="field-error" id={`rv-${k}-err`}>{t(FIELD_ERRORS[k])}</small>

  return (
    <form className="cp-form rv-form" onSubmit={submit} noValidate>
      <h3><T sw={`Andika maoni kuhusu ${product.name}`} en={`Review ${product.name}`} /></h3>

      <div>
        <StarPicker value={form.rating} onChange={set('rating')} invalid={errors.rating} />
        {err('rating')}
      </div>

      <div className="rv-form-row">
        <label className="field">
          <span><T sw="Jina lako" en="Your name" /></span>
          <input id="rv-name" value={form.name} onChange={set('name')} autoComplete="given-name" maxLength={80} aria-invalid={errors.name || undefined} aria-describedby={errors.name ? 'rv-name-err' : undefined} />
          {err('name')}
        </label>
        <label className="field">
          <span><T sw="Mji (si lazima)" en="Town (optional)" /></span>
          <input value={form.location} onChange={set('location')} autoComplete="address-level2" maxLength={80} />
        </label>
      </div>

      <label className="field">
        <span><T sw="Maoni yako" en="Your review" /></span>
        <textarea
          id="rv-body"
          rows={4}
          value={form.body}
          onChange={set('body')}
          maxLength={2000}
          placeholder={t({ sw: 'Uliitumiaje? Ilikusaidiaje?', en: 'How did you use it? How did it help?' })}
          aria-invalid={errors.body || undefined}
          aria-describedby={errors.body ? 'rv-body-err' : undefined}
        />
        {err('body')}
      </label>

      {/* Hidden from people; bots that fill it are ignored by the server. */}
      <label className="visually-hidden" aria-hidden="true">
        Website <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </label>

      {status === 'failed' && (
        <p className="admin-note error" role="alert">
          <T sw="Maoni hayakuweza kutumwa sasa hivi. Jaribu tena baadaye." en="Your review couldn't be sent just now. Please try again later." />
        </p>
      )}
      {status === 'limited' && (
        <p className="admin-note error" role="alert">
          <T sw="Umetuma maoni mengi kwa muda mfupi. Subiri kidogo kisha ujaribu tena." en="You've sent several reviews in a short time. Please wait a little and try again." />
        </p>
      )}
      {status === 'unavailable' && (
        <p className="admin-note error" role="alert">
          <T sw="Bidhaa hii haipatikani tena." en="This product is no longer available." />
        </p>
      )}

      <div className="rv-form-actions">
        <button className="btn wa" type="submit" disabled={sending}>
          {sending ? <T sw="Inatuma…" en="Sending…" /> : <T sw="Tuma maoni" en="Submit review" />}
        </button>
        <button className="btn ghost green" type="button" onClick={onCancel} disabled={sending}>
          <T sw="Ghairi" en="Cancel" />
        </button>
      </div>
      <p className="small">
        <T
          sw="Maoni yataonekana hapa baada ya kukaguliwa. Usiandike namba ya simu wala taarifa za ugonjwa wako binafsi."
          en="Reviews appear here once we've checked them. Please don't include phone numbers or private medical details."
        />
      </p>
    </form>
  )
}

// Reviews section on the product page: summary, approved reviews, and a form to add one.
export default function Reviews({ product }) {
  const t = useT()
  const { lang } = useLang()
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [mode, setMode] = useState('read') // read | write | sent
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    let live = true
    setData(null)
    setFailed(false)
    setMode('read')
    setShowAll(false)
    api.reviews(product.id).then((d) => live && setData(d)).catch(() => live && setFailed(true))
    return () => { live = false }
  }, [product.id])

  // Without the API (e.g. static hosting) there is nothing to read or post to.
  if (failed) return null

  const when = (s) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'sw-TZ', { dateStyle: 'medium' }).format(new Date(s.replace(' ', 'T')))
  const summary = data?.summary
  const list = data?.reviews ?? []
  const visible = showAll ? list : list.slice(0, 5)

  return (
    <section className="band rv" id="maoni" aria-labelledby="rv-title">
      <div className="wrap">
        <div className="prodhead">
          <h2 id="rv-title"><T sw="Maoni ya wateja" en="Customer reviews" /></h2>
          {mode === 'read' && data && (
            <button className="btn wa" type="button" onClick={() => setMode('write')}>
              <T sw="Andika maoni" en="Write a review" />
            </button>
          )}
        </div>

        {!data && <p className="muted" role="status"><T sw="Inapakia…" en="Loading…" /></p>}

        {data && (
          <div className="rv-layout">
            <aside className="rv-summary">
              {summary.count > 0 ? (
                <>
                  <div className="rv-avg">
                    <b>{summary.average.toFixed(1)}</b>
                    <div>
                      <Stars value={summary.average} size={22} />
                      <span className="muted">
                        {t({ sw: `Maoni ${summary.count}`, en: `${summary.count} review${summary.count === 1 ? '' : 's'}` })}
                      </span>
                    </div>
                  </div>
                  <ul className="rv-bars">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <li key={n}>
                        <span>{n} ★</span>
                        <span className="rv-bar"><span style={{ width: `${(summary.stars[n] / summary.count) * 100}%` }} /></span>
                        <span className="muted">{summary.stars[n]}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="muted"><T sw="Bado hakuna maoni. Kuwa wa kwanza!" en="No reviews yet. Be the first!" /></p>
              )}
            </aside>

            <div className="rv-main">
              {mode === 'write' && (
                <ReviewForm product={product} onDone={() => setMode('sent')} onCancel={() => setMode('read')} />
              )}
              {mode === 'sent' && (
                <p className="admin-note rv-thanks" role="status">
                  <T
                    sw="Asante! Maoni yako yamepokelewa na yataonekana hapa baada ya kukaguliwa."
                    en="Thank you! Your review was received and will appear here once we've checked it."
                  />
                </p>
              )}

              {list.length > 0 && (
                <ul className="rv-list">
                  {visible.map((r) => (
                    <li key={r.id} className="rv-item">
                      <div className="rv-item-head">
                        <Stars value={r.rating} />
                        <b>{r.name}</b>
                        {r.location && <span className="muted">· {r.location}</span>}
                        <time className="muted" dateTime={r.createdAt.replace(' ', 'T')}>{when(r.createdAt)}</time>
                      </div>
                      <p lang={r.lang}>{r.body}</p>
                    </li>
                  ))}
                </ul>
              )}
              {list.length > visible.length && (
                <button className="btn ghost green" type="button" onClick={() => setShowAll(true)}>
                  <T sw={`Onyesha maoni yote (${list.length})`} en={`Show all reviews (${list.length})`} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
