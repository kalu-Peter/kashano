import { T, useT } from '../context/LangContext.jsx'
import { categories as defaultCategories } from '../data/products.js'
import { waLink, orderMessage } from '../lib/whatsapp.js'
import { Jar } from './Icons.jsx'

/**
 * Compact card for product grids (2 columns on phones). The whole card opens the product page;
 * the Order button sits above that link and goes straight to WhatsApp.
 * Usage and caution are shown on the product page.
 */
export default function ProductCard({ product: p, categories = defaultCategories }) {
  const t = useT()
  return (
    <article className="card">
      <div className="jar">
        {p.image ? <img src={p.image} alt="" loading="lazy" /> : <Jar color={p.color} />}
      </div>
      <div className="body">
        <span className="tag">
          {t(categories[p.category] ?? '')}
          {p.size ? ` · ${p.size}` : ''}
        </span>
        <h3>
          <a className="card-link" href={`#/bidhaa/${encodeURIComponent(p.id)}`}>{p.name}</a>
        </h3>
        <p className="card-desc">{t(p.description)}</p>
        <div className="card-actions">
          <a className="btn wa" href={waLink(orderMessage(p.name))} data-product={p.id}>
            <T sw="Agiza" en="Order" />
          </a>
          <span className="card-more" aria-hidden="true">
            <T sw="Maelezo →" en="Details →" />
          </span>
        </div>
      </div>
    </article>
  )
}
