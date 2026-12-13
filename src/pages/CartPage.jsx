import { useState } from 'react'
import { T, useLang, useT } from '../context/LangContext.jsx'
import { MAX_QTY, useCart } from '../context/CartContext.jsx'
import { useCatalogue } from '../lib/catalogue.js'
import { api } from '../lib/api.js'
import { waLink } from '../lib/whatsapp.js'
import { Jar, WhatsAppIcon } from '../components/Icons.jsx'

const FIELD_ERRORS = {
  name: { sw: 'Andika jina lako.', en: 'Enter your name.' },
  phone: { sw: 'Andika namba sahihi, mfano 0783 716 161 au +254 792 959 220.', en: 'Enter a valid number, e.g. 0783 716 161 or +254 792 959 220.' },
  email: { sw: 'Barua pepe hii si sahihi.', en: 'This email address is not valid.' },
  location: { sw: 'Andika mji au mkoa wako.', en: 'Enter your town or region.' },
}

function Field({ name, label, error, children }) {
  const t = useT()
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="field-error" id={`co-${name}-err`}>{t(FIELD_ERRORS[name])}</small>}
    </label>
  )
}

/** Plain-text order for WhatsApp, used if the order can't reach our server. */
function whatsappOrder(lines, form) {
  const text = ['Habari, ningependa kuagiza:', ...lines.map(({ p, qty }) => `${qty} × ${p.name}${p.size ? ` (${p.size})` : ''}`), '']
  if (form.name.trim()) text.push(`Jina: ${form.name.trim()}`)
  if (form.location.trim()) text.push(`Mahali: ${form.location.trim()}`)
  return text.join('\n')
}

// #/kikapu – the cart and checkout.
export default function CartPage() {
  const t = useT()
  const { lang } = useLang()
  const { items, setQty, remove, clear } = useCart()
  const { products, ready } = useCatalogue()
  const [form, setForm] = useState({ name: '', phone: '', email: '', location: '', note: '', website: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | failed | limited
  const [done, setDone] = useState(null)

  const lines = items
    .map((i) => ({ ...i, p: products.find((x) => x.id === i.id) }))
    .filter((l) => l.p || !ready)
  const gone = ready ? items.filter((i) => !products.some((x) => x.id === i.id)) : []
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  async function submit(e) {
    e.preventDefault()
    const missing = {}
    if (!form.name.trim()) missing.name = true
    if (form.phone.replace(/\D/g, '').length < 9) missing.phone = true
    if (!form.location.trim()) missing.location = true
    if (Object.keys(missing).length) {
      setErrors(missing)
      document.getElementById(`co-${Object.keys(missing)[0]}`)?.focus()
      return
    }

    setStatus('sending')
    try {
      const r = await api.placeOrder({
        ...form,
        lang,
        items: lines.filter((l) => l.p).map((l) => ({ id: l.id, qty: l.qty })),
      })
      setDone({ ...r, email: form.email.trim(), phone: form.phone.trim() })
      clear()
      window.scrollTo({ top: 0, behavior: 'instant' })
    } catch (err) {
      if (err.status === 422 && err.data?.fields) {
        const f = err.data.fields
        setErrors(Object.fromEntries(Object.keys(f).filter((k) => k in FIELD_ERRORS).map((k) => [k, true])))
        // Products hidden or deleted since they were added: drop them so the customer can retry.
        for (const id of err.data.unavailable ?? []) remove(id)
        setStatus(f.items ? 'unavailable' : 'idle')
      } else {
        setStatus(err.status === 429 ? 'limited' : 'failed')
      }
    }
  }

  const crumbs = (
    <nav className="crumbs" aria-label={t({ sw: 'Mahali ulipo', en: 'Breadcrumb' })}>
      <a href="#top"><T sw="Nyumbani" en="Home" /></a> <span aria-hidden="true">/</span> <T sw="Kikapu" en="Cart" />
    </nav>
  )

  if (done) {
    const sentWa = ['sent', 'logged'].includes(done.notified?.customer_whatsapp)
    const sentEmail = ['sent', 'logged'].includes(done.notified?.customer_email)
    return (
      <section className="band page">
        <div className="wrap co-done">
          <span className="co-tick" aria-hidden="true">✓</span>
          <h1 className="page-title"><T sw="Asante! Oda imepokelewa" en="Thank you! Order received" /></h1>
          <p className="co-ref">
            <T sw="Namba ya oda:" en="Order number:" /> <b>{done.ref}</b>
          </p>
          <p>
            <T
              sw={`Tutakupigia au kukuandikia kwenye ${done.phone} hivi punde kuthibitisha bei, malipo na usafirishaji.`}
              en={`We will call or message you on ${done.phone} soon to confirm the price, payment and delivery.`}
            />
          </p>
          {(sentWa || sentEmail) && (
            <p className="muted">
              {sentWa && sentEmail && <T sw={`Tumekutumia uthibitisho kwa WhatsApp na kwa ${done.email}.`} en={`We've sent a confirmation on WhatsApp and to ${done.email}.`} />}
              {sentWa && !sentEmail && <T sw="Tumekutumia uthibitisho kwa WhatsApp." en="We've sent a confirmation on WhatsApp." />}
              {!sentWa && sentEmail && <T sw={`Tumekutumia uthibitisho kwa ${done.email}.`} en={`We've sent a confirmation to ${done.email}.`} />}
            </p>
          )}
          <a className="btn wa" href="#/bidhaa"><T sw="Endelea kununua" en="Continue shopping" /></a>
        </div>
      </section>
    )
  }

  if (!items.length) {
    return (
      <section className="band page">
        <div className="wrap">
          {crumbs}
          <h1 className="page-title"><T sw="Kikapu chako" en="Your cart" /></h1>
          <p className="empty">
            <T sw="Kikapu chako hakina kitu bado." en="Your cart is empty." />
            <br />
            <a className="btn wa co-empty-btn" href="#/bidhaa"><T sw="Tazama bidhaa" en="Browse products" /></a>
          </p>
        </div>
      </section>
    )
  }

  const sending = status === 'sending'

  return (
    <section className="band page">
      <div className="wrap">
        {crumbs}
        <h1 className="page-title"><T sw="Kikapu chako" en="Your cart" /></h1>
        <p className="muted page-lead">
          <T
            sw="Jaza taarifa zako na utume oda. Tutakupigia kuthibitisha bei, malipo na usafirishaji kabla ya kutuma bidhaa."
            en="Fill in your details and send the order. We'll call you to confirm the price, payment and delivery before sending anything."
          />
        </p>

        <div className="co">
          <div className="co-items">
            {status === 'unavailable' && (
              <p className="admin-note error" role="alert">
                <T sw="Baadhi ya bidhaa hazipatikani tena na zimeondolewa kwenye kikapu. Angalia oda na utume tena." en="Some products are no longer available and were removed from your cart. Check your order and send again." />
              </p>
            )}
            <ul className="co-list">
              {lines.map(({ id, qty, p }) => (
                <li key={id}>
                  <a className="co-thumb" href={`#/bidhaa/${encodeURIComponent(id)}`} tabIndex={-1} aria-hidden="true">
                    {p?.image ? <img src={p.image} alt="" /> : <Jar color={p?.color ?? 'var(--green)'} />}
                  </a>
                  <div className="co-info">
                    <a href={`#/bidhaa/${encodeURIComponent(id)}`}><b>{p?.name ?? '…'}</b></a>
                    {p?.size && <span>{p.size}</span>}
                  </div>
                  <div className="qty" role="group" aria-label={t({ sw: `Idadi ya ${p?.name}`, en: `Quantity of ${p?.name}` })}>
                    <button type="button" onClick={() => setQty(id, qty - 1)} disabled={qty <= 1 || sending} aria-label={t({ sw: 'Punguza', en: 'Decrease' })}>−</button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_QTY}
                      value={qty}
                      disabled={sending}
                      onChange={(e) => setQty(id, e.target.value)}
                      aria-label={t({ sw: 'Idadi', en: 'Quantity' })}
                    />
                    <button type="button" onClick={() => setQty(id, qty + 1)} disabled={qty >= MAX_QTY || sending} aria-label={t({ sw: 'Ongeza', en: 'Increase' })}>+</button>
                  </div>
                  <button type="button" className="co-remove" onClick={() => remove(id)} disabled={sending}>
                    <T sw="Ondoa" en="Remove" />
                  </button>
                </li>
              ))}
            </ul>
            {gone.length > 0 && (
              <p className="small">
                <T sw="Bidhaa nyingine kwenye kikapu hazipatikani tena." en="Other items in your cart are no longer available." />{' '}
                <button type="button" className="linkish" onClick={() => gone.forEach((i) => remove(i.id))}>
                  <T sw="Ziondoe" en="Remove them" />
                </button>
              </p>
            )}
            <a className="co-more" href="#/bidhaa"><T sw="← Ongeza bidhaa nyingine" en="← Add more products" /></a>
          </div>

          <form className="cp-form co-form" onSubmit={submit} noValidate>
            <h2><T sw="Taarifa zako" en="Your details" /></h2>

            <Field name="name" label={t({ sw: 'Jina kamili', en: 'Full name' })} error={errors.name}>
              <input id="co-name" value={form.name} onChange={set('name')} autoComplete="name" maxLength={100} aria-invalid={errors.name || undefined} aria-describedby={errors.name ? 'co-name-err' : undefined} />
            </Field>
            <Field name="phone" label={t({ sw: 'Namba ya simu / WhatsApp', en: 'Phone / WhatsApp number' })} error={errors.phone}>
              <input id="co-phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="07xx xxx xxx" maxLength={30} aria-invalid={errors.phone || undefined} aria-describedby={errors.phone ? 'co-phone-err' : undefined} />
            </Field>
            <Field name="email" label={t({ sw: 'Barua pepe (si lazima)', en: 'Email (optional)' })} error={errors.email}>
              <input id="co-email" type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={190} aria-invalid={errors.email || undefined} aria-describedby={errors.email ? 'co-email-err' : undefined} />
            </Field>
            <Field name="location" label={t({ sw: 'Mji / Mkoa wa kupelekewa', en: 'Delivery town / region' })} error={errors.location}>
              <input id="co-location" value={form.location} onChange={set('location')} autoComplete="address-level2" maxLength={200} aria-invalid={errors.location || undefined} aria-describedby={errors.location ? 'co-location-err' : undefined} />
            </Field>
            <label className="field">
              <span><T sw="Maelezo mengine (si lazima)" en="Anything else (optional)" /></span>
              <textarea rows={3} value={form.note} onChange={set('note')} maxLength={1000} />
            </label>
            {/* Hidden from people; bots that fill it are ignored by the server. */}
            <label className="visually-hidden" aria-hidden="true">
              Website <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
            </label>

            {status === 'failed' && (
              <div className="admin-note error" role="alert">
                <p>
                  <T sw="Oda haikuweza kutumwa sasa hivi. Unaweza kuituma kwa WhatsApp badala yake:" en="The order couldn't be sent just now. You can send it on WhatsApp instead:" />
                </p>
                <a className="btn wa" href={waLink(whatsappOrder(lines.filter((l) => l.p), form))}>
                  <WhatsAppIcon size={18} /> <T sw="Tuma kwa WhatsApp" en="Send on WhatsApp" />
                </a>
              </div>
            )}
            {status === 'limited' && (
              <p className="admin-note error" role="alert">
                <T sw="Umetuma oda nyingi kwa muda mfupi. Subiri kidogo au tuandikie WhatsApp." en="You've sent several orders in a short time. Please wait a little or message us on WhatsApp." />
              </p>
            )}

            <button className="btn wa" type="submit" disabled={sending || !lines.some((l) => l.p)}>
              {sending ? <T sw="Inatuma…" en="Sending…" /> : <T sw="Tuma oda" en="Place order" />}
            </button>
            <p className="small cp-to">
              <T
                sw="Utapokea uthibitisho kwa WhatsApp, na kwa barua pepe ukiiandika. Hakuna malipo sasa."
                en="You'll get a confirmation on WhatsApp, and by email if you add one. Nothing is charged now."
              />
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
