import { T, useT } from '../context/LangContext.jsx'
import { services } from '../data/site.js'
import { ServiceIcon } from './Icons.jsx'

export default function Services() {
  const t = useT()
  return (
    <section className="band svc" id="huduma">
      <div className="wrap">
        <h2><T sw="Huduma" en="Services" /></h2>
        <div className="svcg">
          {services.map((s) => (
            <div key={s.icon}>
              <ServiceIcon name={s.icon} color={s.color} />
              <h3>{t(s.title)}</h3>
              <p>{t(s.text)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
