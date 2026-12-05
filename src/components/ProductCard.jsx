import { T, useT } from '../context/LangContext.jsx'
import { categories as defaultCategories } from '../data/products.js'
import { waLink, orderMessage } from '../lib/whatsapp.js'
import { Jar } from './Icons.jsx'

export default function ProductCard({ product: p, categories = defaultCategories }) {
  const t = useT()
  return (
    <article className="card">
      <div className="jar">
        {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <Jar color={p.color} />}
      </div>
      <div className="body">
        <span className="tag">
          {t(categories[p.category] ?? '')}
          {p.size ? ` · ${p.size}` : ''}
        </span>
        <h3>{p.name}</h3>
        <p>{t(p.description)}</p>
        {p.usage && (
          <div className="use">
            <b><T sw="Matumizi:" en="How to use:" /></b> {t(p.usage)}
          </div>
        )}
        {p.caution && <div className="note">{t(p.caution)}</div>}
        <a className="btn wa" href={waLink(orderMessage(p.name))} data-product={p.id}>
          <T sw="Agiza" en="Order" />
        </a>
      </div>
    </article>
  )
}
