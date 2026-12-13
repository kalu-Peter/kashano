import { useState } from 'react'
import { T, useT } from '../context/LangContext.jsx'
import { address, ORDER_NUMBER, phones, services } from '../data/site.js'
import { waLink } from '../lib/whatsapp.js'
import { trackContact } from '../lib/track.js'
import { PinIcon, WhatsAppIcon } from '../components/Icons.jsx'

// Topics for the message form. `sw` is also what the centre sees in the WhatsApp message.
const topics = [
  { sw: 'Kuagiza bidhaa', en: 'Ordering a product' },
  ...services.map((s) => s.title),
  { sw: 'Jambo lingine', en: 'Something else' },
]

const mapsLink = (place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
const telLink = (n) => `tel:${n.replace(/[^\d+]/g, '')}`

// #/mawasiliano – ways to reach the centre, and a form that opens WhatsApp with the message written.
export default function ContactPage() {
  const t = useT()
  const [name, setName] = useState('')
  const [topic, setTopic] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    if (!message.trim()) {
      setError(true)
      return
    }
    const lines = ['Habari Kashano Herbal Medicine Centre.']
    if (name.trim()) lines.push(`Jina: ${name.trim()}`)
    lines.push(`Mada: ${topics[topic].sw}`, '', message.trim())
    const text = lines.join('\n')
    trackContact()
    window.open(waLink(text), '_blank', 'noopener')
  }

  return (
    <section className="band page">
      <div className="wrap">
        <nav className="crumbs" aria-label={t({ sw: 'Mahali ulipo', en: 'Breadcrumb' })}>
          <a href="#top"><T sw="Nyumbani" en="Home" /></a> <span aria-hidden="true">/</span> <T sw="Mawasiliano" en="Contact" />
        </nav>
        <h1 className="page-title"><T sw="Wasiliana nasi" en="Contact us" /></h1>
        <p className="muted page-lead">
          <T
            sw="Tuandikie, tupigie simu au tutembelee Nyangao, Lindi. Tunajibu kwa Kiswahili na Kiingereza."
            en="Write to us, call, or visit us at Nyangao, Lindi. We reply in Swahili and English."
          />
        </p>

        <div className="cp">
          <form className="cp-form" onSubmit={onSubmit} noValidate>
            <h2><T sw="Tuma ujumbe" en="Send a message" /></h2>
            <p className="small">
              <T
                sw="Ujumbe wako utafunguka kwenye WhatsApp ukiwa tayari kutumwa."
                en="Your message opens in WhatsApp, ready to send."
              />
            </p>

            <label className="field">
              <span><T sw="Jina lako (si lazima)" en="Your name (optional)" /></span>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
            </label>

            <label className="field">
              <span><T sw="Mada" en="Topic" /></span>
              <select value={topic} onChange={(e) => setTopic(Number(e.target.value))}>
                {topics.map((tp, i) => (
                  <option key={tp.sw} value={i}>{t(tp)}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span><T sw="Ujumbe" en="Message" /></span>
              <textarea
                rows={5}
                value={message}
                maxLength={1500}
                aria-invalid={error || undefined}
                aria-describedby={error ? 'cp-error' : undefined}
                onChange={(e) => {
                  setMessage(e.target.value)
                  if (error && e.target.value.trim()) setError(false)
                }}
              />
            </label>
            {error && (
              <p className="field-error" id="cp-error" role="alert">
                <T sw="Tafadhali andika ujumbe wako." en="Please write your message." />
              </p>
            )}

            <button className="btn wa" type="submit">
              <WhatsAppIcon /> <T sw="Tuma kwa WhatsApp" en="Send on WhatsApp" />
            </button>
            <p className="small cp-to">
              <T sw={`Itatumwa kwa ${ORDER_NUMBER}`} en={`Goes to ${ORDER_NUMBER}`} />
            </p>
          </form>

          <div className="cp-side">
            <div>
              <h2><T sw="Simu na WhatsApp" en="Phone and WhatsApp" /></h2>
              <ul className="cp-phones">
                {phones.map((p) => (
                  <li key={p.number}>
                    <span className="cp-num">
                      {p.number} <small>{p.country}</small>
                    </span>
                    <span className="cp-actions">
                      <a className="btn wa" href={waLink(null, p.number)} aria-label={`WhatsApp ${p.number}`}>
                        <WhatsAppIcon size={18} /> WhatsApp
                      </a>
                      <a className="btn ghost green" href={telLink(p.number)} aria-label={`${t({ sw: 'Piga', en: 'Call' })} ${p.number}`}>
                        <T sw="Piga" en="Call" />
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="cp-places">
              <h2><T sw="Tutembelee" en="Visit us" /></h2>
              <div className="cp-place">
                <PinIcon />
                <div>
                  <b><T sw="Kituo" en="Centre" /></b>
                  <p>{address.centre}</p>
                  <a href={mapsLink(address.centre)} target="_blank" rel="noopener noreferrer">
                    <T sw="Fungua kwenye ramani" en="Open in Maps" />
                  </a>
                </div>
              </div>
              <div className="cp-place">
                <PinIcon color="var(--gold)" />
                <div>
                  <b><T sw="Makao ya kihistoria" en="Heritage home" /></b>
                  <p>{address.heritage}</p>
                  <a href={mapsLink(address.heritage)} target="_blank" rel="noopener noreferrer">
                    <T sw="Fungua kwenye ramani" en="Open in Maps" />
                  </a>
                </div>
              </div>
              <div className="cp-place">
                <span className="cp-dot" aria-hidden="true" />
                <div>
                  <b><T sw="Sanduku la posta" en="Postal address" /></b>
                  <p>{address.postal}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="pd-caution cp-note">
          <T
            sw="Kwa dharura ya kiafya, usisubiri jibu letu: nenda kituo cha afya kilicho karibu mara moja."
            en="In a health emergency, don't wait for our reply: go to the nearest health facility straight away."
          />
        </p>
      </div>
    </section>
  )
}
