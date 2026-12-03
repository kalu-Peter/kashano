import { useState } from 'react'
import { T, useT } from '../context/LangContext.jsx'
import { categories, products } from '../data/products.js'
import ProductCard from './ProductCard.jsx'

export default function Products() {
  const t = useT()
  const [cat, setCat] = useState('all')
  const shown = products.filter((p) => cat === 'all' || p.category === cat)

  return (
    <section className="band" id="bidhaa">
      <div className="wrap">
        <div className="prodhead">
          <h2><T sw="Bidhaa zetu" en="Our products" /></h2>
          <div className="filters" role="group" aria-label="Category">
            {Object.entries(categories).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={cat === key} onClick={() => setCat(key)}>
                {t(label)}
              </button>
            ))}
          </div>
        </div>
        <div className="grid">
          {shown.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <p className="small">
          <T
            sw="Bei hutolewa kupitia WhatsApp. Maelezo ya bidhaa ni rasimu ya kuthibitishwa na kituo."
            en="Prices are given on WhatsApp. Product descriptions are a draft for the centre to confirm."
          />
        </p>
      </div>
    </section>
  )
}
