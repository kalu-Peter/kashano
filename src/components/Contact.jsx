import { T } from '../context/LangContext.jsx'
import { address, motto, phones } from '../data/site.js'
import { waLink } from '../lib/whatsapp.js'

export default function Contact() {
  return (
    <section className="band contact" id="mawasiliano">
      <div className="wrap cg">
        <div>
          <h2><T sw="Wasiliana nasi" en="Contact us" /></h2>
          <p>
            <T sw="Bonyeza namba kufungua WhatsApp. Tunajibu kwa Kiswahili na Kiingereza." en="Tap a number to open WhatsApp. We reply in Swahili and English." />
          </p>
          <ul className="phones">
            {phones.map((p) => (
              <li key={p.number}>
                <a href={waLink(null, p.number)}>
                  {p.number} <small>{p.country}</small>
                </a>
              </li>
            ))}
          </ul>
          <a className="btn ghost green contact-more" href="#/mawasiliano">
            <T sw="Tuma ujumbe / njia zaidi →" en="Send a message / more ways →" />
          </a>
        </div>
        <div className="addr">
          <p><b><T sw="Kituo" en="Centre" /></b><br />{address.centre}</p>
          <p><b><T sw="Makao ya kihistoria" en="Heritage home" /></b><br />{address.heritage}</p>
          <p><b><T sw="Sanduku la posta" en="Postal address" /></b><br />{address.postal}</p>
          <p><b><T sw="Kauli mbiu" en="Motto" /></b><br />{motto.join(' • ')}</p>
        </div>
      </div>
    </section>
  )
}
