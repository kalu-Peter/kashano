import { useState } from 'react'
import { T, useT } from '../context/LangContext.jsx'
import { useCatalogue } from '../lib/catalogue.js'
import ProductCard from '../components/ProductCard.jsx'

// #/bidhaa – every visible product, with search and category filter.
export default function ProductsPage() {
  const t = useT()
  const { categories, products } = useCatalogue()
  const [cat, setCat] = useState('all')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const shown = products.filter(
    (p) =>
      (cat === 'all' || p.category === cat) &&
      (!q || `${p.name} ${p.description?.sw ?? ''} ${p.description?.en ?? ''}`.toLowerCase().includes(q)),
  )

  return (
    <section className="band page">
      <div className="wrap">
        <nav className="crumbs" aria-label={t({ sw: 'Mahali ulipo', en: 'Breadcrumb' })}>
          <a href="#top"><T sw="Nyumbani" en="Home" /></a> <span aria-hidden="true">/</span> <T sw="Bidhaa" en="Products" />
        </nav>
        <h1 className="page-title"><T sw="Bidhaa zetu" en="Our products" /></h1>
        <p className="muted page-lead">
          <T
            sw="Dawa za asili na mafuta kutoka Kashano Herbal Medicine Centre. Bonyeza bidhaa kusoma matumizi na tahadhari, au agiza moja kwa moja kwa WhatsApp."
            en="Herbal blends and oils from Kashano Herbal Medicine Centre. Tap a product to read how to use it and its cautions, or order straight on WhatsApp."
          />
        </p>

        <div className="toolbar">
          <label className="search">
            <span className="visually-hidden"><T sw="Tafuta bidhaa" en="Search products" /></span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t({ sw: 'Tafuta bidhaa…', en: 'Search products…' })}
            />
          </label>
          <div className="filters" role="group" aria-label={t({ sw: 'Kundi', en: 'Category' })}>
            {Object.entries(categories).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={cat === key} onClick={() => setCat(key)}>
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        <p className="small result-count" role="status">
          <T sw={`Bidhaa ${shown.length}`} en={`${shown.length} ${shown.length === 1 ? 'product' : 'products'}`} />
        </p>

        {shown.length ? (
          <div className="grid">
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} categories={categories} />
            ))}
          </div>
        ) : (
          <p className="empty">
            <T sw="Hakuna bidhaa inayolingana. Jaribu neno lingine au kundi jingine." en="No products match. Try another word or category." />
          </p>
        )}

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
