import { T } from '../context/LangContext.jsx'
import { useCatalogue } from '../lib/catalogue.js'
import ProductCard from './ProductCard.jsx'

const PREVIEW = 4

// Homepage section: a few products and a link to the full products page.
export default function Products() {
  const { categories, products } = useCatalogue()

  return (
    <section className="band" id="bidhaa">
      <div className="wrap">
        <div className="prodhead">
          <h2><T sw="Bidhaa zetu" en="Our products" /></h2>
          <a className="btn ghost green" href="#/bidhaa">
            <T sw={`Tazama zote (${products.length})`} en={`See all (${products.length})`} />
          </a>
        </div>
        <div className="grid">
          {products.slice(0, PREVIEW).map((p) => (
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
