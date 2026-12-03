import { T, useLang } from '../context/LangContext.jsx'

const links = [
  { href: '#kuhusu', sw: 'Kuhusu', en: 'About' },
  { href: '#bidhaa', sw: 'Bidhaa', en: 'Products' },
  { href: '#huduma', sw: 'Huduma', en: 'Services' },
  { href: '#mawasiliano', sw: 'Mawasiliano', en: 'Contact' },
]

export default function Nav() {
  const { toggle } = useLang()
  return (
    <nav className="nav" aria-label="Main">
      <div className="wrap">
        <a className="brand" href="#top">
          <img src="/logo.jpg" alt="Nembo ya Kashano Ndaro" />
          <span>
            Kashano
            <br />
            <small>Herbal Medicine Centre</small>
          </span>
        </a>
        <div className="links">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              <T sw={l.sw} en={l.en} />
            </a>
          ))}
        </div>
        <button className="lang" type="button" onClick={toggle} aria-label="Change language">
          <T sw="English" en="Kiswahili" />
        </button>
        <a className="lang admin-btn" href="#/admin">
          <T sw="Msimamizi" en="Admin" />
        </a>
      </div>
    </nav>
  )
}
