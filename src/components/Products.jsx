import { useEffect, useState } from 'react'
import { T, useT } from '../context/LangContext.jsx'
import { categories as fallbackCategories, products as fallbackProducts } from '../data/products.js'
import { api } from '../lib/api.js'
import ProductCard from './ProductCard.jsx'

// Products come from the admin database. If the API can't be reached (e.g. static hosting),
// the bundled list in src/data/products.js is shown instead.
function useCatalogue() {
  const [data, setData] = useState({ categories: fallbackCategories, products: fallbackProducts })

  useEffect(() => {
    let live = true
    api
      .catalogue()
      .then(({ categories, products }) => {
        if (!live) return
        const cats = { all: fallbackCategories.all }
        for (const c of categories) cats[c.id] = { sw: c.sw, en: c.en }
        setData({ categories: cats, products })
      })
      .catch(() => { /* keep the bundled list */ })
    return () => { live = false }
  }, [])

  return data
}

export default function Products() {
  const t = useT()
  const { categories, products } = useCatalogue()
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
            <ProductCard key={p.id} product={p} categories={categories} />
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
