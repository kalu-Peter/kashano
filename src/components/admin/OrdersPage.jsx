import { useCallback, useEffect, useState } from 'react'
import { T, useLang, useT } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'

export const STATUS = {
  new: { sw: 'Mpya', en: 'New' },
  confirmed: { sw: 'Imethibitishwa', en: 'Confirmed' },
  sent: { sw: 'Imetumwa', en: 'Sent' },
  completed: { sw: 'Imekamilika', en: 'Completed' },
  cancelled: { sw: 'Imeghairiwa', en: 'Cancelled' },
}

const CHANNEL = {
  admin_email: { sw: 'Barua pepe (admin)', en: 'Email (admin)' },
  admin_whatsapp: { sw: 'WhatsApp (admin)', en: 'WhatsApp (admin)' },
  customer_email: { sw: 'Barua pepe (mteja)', en: 'Email (customer)' },
  customer_whatsapp: { sw: 'WhatsApp (mteja)', en: 'WhatsApp (customer)' },
}

const SENT = {
  sent: { sw: 'imetumwa', en: 'sent' },
  logged: { sw: 'faili (majaribio)', en: 'file (dev)' },
  failed: { sw: 'imeshindwa', en: 'failed' },
}

export default function OrdersPage({ onAuthError }) {
  const t = useT()
  const { lang } = useLang()
  const [filter, setFilter] = useState('new')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const guard = useCallback((err) => { onAuthError(err); setError(err.message) }, [onAuthError])

  useEffect(() => {
    setData(null)
    setError(null)
    api.orders(filter).then(setData).catch(guard)
  }, [filter, guard])

  async function changeStatus(order, status) {
    setError(null)
    try {
      const { order: updated } = await api.setOrderStatus(order.id, status)
      setData((d) => ({
        counts: { ...d.counts, [order.status]: d.counts[order.status] - 1, [status]: d.counts[status] + 1 },
        // Leaves the list when it no longer matches the filter.
        orders: filter && status !== filter ? d.orders.filter((o) => o.id !== order.id) : d.orders.map((o) => (o.id === order.id ? updated : o)),
      }))
    } catch (err) {
      guard(err)
    }
  }

  const when = (s) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'sw-TZ', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(s.replace(' ', 'T')))
  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0

  return (
    <>
      <div className="dash-head">
        <h1><T sw="Oda" en="Orders" /></h1>
      </div>

      <div className="filters" role="group" aria-label={t({ sw: 'Hali ya oda', en: 'Order status' })}>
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
      {data && !data.orders.length && (
        <p className="empty"><T sw="Hakuna oda hapa." en="No orders here." /></p>
      )}

      {data && data.orders.length > 0 && (
        <ul className="orders">
          {data.orders.map((o) => {
            const failed = o.notifications.filter((n) => n.status === 'failed')
            return (
              <li key={o.id} className={`order is-${o.status}`}>
                <div className="order-head">
                  <div>
                    <b className="order-ref">{o.ref}</b> <span className="pill">{t(STATUS[o.status])}</span>
                    <div className="order-when">{when(o.createdAt)}</div>
                  </div>
                  <select
                    value={o.status}
                    aria-label={t({ sw: `Hali ya ${o.ref}`, en: `Status of ${o.ref}` })}
                    onChange={(e) => changeStatus(o, e.target.value)}
                  >
                    {Object.keys(STATUS).map((s) => <option key={s} value={s}>{t(STATUS[s])}</option>)}
                  </select>
                </div>

                <div className="order-body">
                  <div className="order-customer">
                    <b>{o.name}</b>
                    <span>
                      <a href={`tel:+${o.phoneDigits}`}>{o.phone}</a> ·{' '}
                      <a href={`https://wa.me/${o.phoneDigits}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                    </span>
                    {o.email && <a href={`mailto:${o.email}`}>{o.email}</a>}
                    <span>{o.location}</span>
                    {o.note && <p className="order-note">{o.note}</p>}
                  </div>
                  <ul className="order-items">
                    {o.items.map((i, n) => (
                      <li key={n}><b>{i.quantity} ×</b> {i.name}{i.size ? ` (${i.size})` : ''}</li>
                    ))}
                  </ul>
                </div>

                <details className="order-msgs">
                  <summary>
                    <T sw="Ujumbe uliotumwa" en="Messages sent" />
                    {failed.length > 0 && <span className="pill bad">{failed.length} <T sw="imeshindwa" en="failed" /></span>}
                  </summary>
                  <ul>
                    {o.notifications.map((n, i) => (
                      <li key={i}>
                        {t(CHANNEL[n.channel])} → {n.recipient}: <span className={`pill${n.status === 'failed' ? ' bad' : ''}`}>{t(SENT[n.status])}</span>
                        {n.error && <small className="pf-err"> {n.error}</small>}
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
