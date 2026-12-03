import { T } from '../context/LangContext.jsx'
import { motto } from '../data/site.js'
import { waLink, generalMessage } from '../lib/whatsapp.js'
import { WhatsAppIcon } from './Icons.jsx'
import HeroScene from './HeroScene.jsx'

export default function Hero() {
  return (
    <header className="band hero" id="top">
      <div className="wrap">
        <div className="top">
          <div>
            <h1>Kashano Herbal Medicine Centre</h1>
            <p className="lead">
              <T
                sw="Kituo cha tiba asilia, Tanzania. Kutoka katika urithi wa mababu, kuelekea elimu, utafiti na teknolojia ya kisasa."
                en="A traditional medicine centre in Tanzania. From the heritage of our ancestors, towards education, research and modern technology."
              />
            </p>
            <div className="motto">
              {motto.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
          <div className="cta">
            <a className="btn wa" href={waLink(generalMessage)}>
              <WhatsAppIcon />
              <T sw="Agiza kwa WhatsApp" en="Order on WhatsApp" />
            </a>
            <a className="btn ghost" href="#bidhaa">
              <T sw="Tazama bidhaa" en="See products" />
            </a>
          </div>
        </div>
        <div className="scene" aria-hidden="true">
          <HeroScene />
          <img className="seal" src="/logo.jpg" alt="" />
        </div>
      </div>
    </header>
  )
}
