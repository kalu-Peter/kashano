import { useCallback, useEffect, useState } from 'react'
import { T, useLang, useT } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'
import { Stars } from '../Reviews.jsx'

const STATUS = {
  pending: { sw: 'Zinasubiri', en: 'Waiting' },
  approved: { sw: 'Zimeidhinishwa', en: 'Approved' },
  hidden: { sw: 'Zimefichwa', en: 'Hidden' },
}

// Admin → Reviews: visitors' reviews appear on the site only after approval here.
export default function ReviewsPage({ onAuthError }) {
  const t = useT()
  const { lang } = useLang()
  const [filter, setFilter] = useState('pending')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(null) // id of the review being changed

  const guard = useCallback((err) => { onAuthError(err); setError(err.message) }, [onAuthError])

  useEffect(() => {
    setData(null)
    setError(null)
    api.adminReviews(filter).then(setData).catch(guard)
  }, [filter, guard])

  async function changeStatus(review, status) {
    setError(null)
    setBusy(review.id)
    try {
      const { review: updated } = await api.setReviewStatus(review.id, status)
      setData((d) => ({
        counts: { ...d.counts, [review.status]: d.counts[review.status] - 1, [status]: d.counts[status] + 1 },
        // Leaves the list when it no longer matches the filter.
        reviews: filter && status !== filter ? d.reviews.filter((r) => r.id !== review.id) : d.reviews.map((r) => (r.id === review.id ? updated : r)),
      }))
    } catch (err) {
      guard(err)
    } finally {
      setBusy(null)
    }
  }

  async function remove(review) {
    if (!window.confirm(t({ sw: `Futa maoni ya ${review.name}? Hatua hii haiwezi kurudishwa.`, en: `Delete ${review.name}'s review? This cannot be undone.` }))) return
    setError(null)
    setBusy(review.id)
    try {
      await api.deleteReview(review.id)
      setData((d) => ({
        counts: { ...d.counts, [review.status]: d.counts[review.status] - 1 },
        reviews: d.reviews.filter((r) => r.id !== review.id),
      }))
    } catch (err) {
      guard(err)
    } finally {
      setBusy(null)
    }
  }

  const when = (s) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'sw-TZ', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(s.replace(' ', 'T')))
  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0

  return (
    <>
      <div className="dash-head">
        <h1><T sw="Maoni ya wateja" en="Reviews" /></h1>
      </div>
      <p className="muted">
        <T
          sw="Maoni mapya hayaonekani kwenye tovuti hadi uyaidhinishe. Ficha maoni yenye matangazo, matusi, au madai ya kutibu magonjwa."
          en="New reviews don't show on the site until you approve them. Hide reviews with spam, abuse, or claims of curing diseases."
        />
      </p>

      <div className="filters" role="group" aria-label={t({ sw: 'Hali ya maoni', en: 'Review status' })}>
        {Object.keys(STATUS).map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {t(STATUS[s])}{data ? ` (${data.counts[s]})` : ''}
          </button>
        ))}
        <button type="button" aria-pressed={filter === ''} onClick={() => setFilter('')}>
          <T sw="Zote" en="All" />{data ? ` (${total})` : ''}
        </button>
      </div>

      {error && <p className="admin-note error" role="alert">{error}</p>}
      {!data && !error && <p className="muted"><T sw="Inapakia…" en="Loading…" /></p>}
      {data && !data.reviews.length && (
        <p className="empty"><T sw="Hakuna maoni hapa." en="No reviews here." /></p>
      )}

      {data && data.reviews.length > 0 && (
        <ul className="orders">
          {data.reviews.map((r) => (
            <li key={r.id} className={`order is-${r.status}`}>
              <div className="order-head">
                <div>
                  <Stars value={r.rating} /> <b>{r.name}</b>
                  {r.location && <span className="muted"> · {r.location}</span>}{' '}
                  <span className="pill">{t(STATUS[r.status])}</span>
                  <div className="order-when">
                    <a href={`#/bidhaa/${encodeURIComponent(r.product.id)}`} target="_blank" rel="noopener noreferrer">{r.product.name}</a>
                    {' · '}{when(r.createdAt)}
                    {r.reviewedBy && <> · <T sw={`na ${r.reviewedBy}`} en={`by ${r.reviewedBy}`} /></>}
                  </div>
                </div>
                <div className="review-actions">
                  {r.status !== 'approved' && (
                    <button type="button" className="btn wa" disabled={busy === r.id} onClick={() => changeStatus(r, 'approved')}>
                      <T sw="Idhinisha" en="Approve" />
                    </button>
                  )}
                  {r.status !== 'hidden' && (
                    <button type="button" className="btn ghost green" disabled={busy === r.id} onClick={() => changeStatus(r, 'hidden')}>
                      <T sw="Ficha" en="Hide" />
                    </button>
                  )}
                  <button type="button" className="btn ghost danger" disabled={busy === r.id} onClick={() => remove(r)}>
                    <T sw="Futa" en="Delete" />
                  </button>
                </div>
              </div>
              <p className="order-note" lang={r.lang}>{r.body}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
