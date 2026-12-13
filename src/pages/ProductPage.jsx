import { useEffect } from 'react'
import { T, useT } from '../context/LangContext.jsx'
import { useCatalogue } from '../lib/catalogue.js'
import { waLink, orderMessage } from '../lib/whatsapp.js'
import { Jar, WhatsAppIcon } from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import AddToCart from '../components/AddToCart.jsx'
import Reviews from '../components/Reviews.jsx'

const SITE_TITLE = document.title

// #/bidhaa/<id> – one product with full directions and cautions.
export default function ProductPage({ id }) {
  const t = useT()
  const { categories, products, ready } = useCatalogue()
  const p = products.find((x) => x.id === id)

  useEffect(() => {
    document.title = p ? `${p.name} · Kashano` : SITE_TITLE
    return () => { document.title = SITE_TITLE }
  }, [p])

  if (!p) {
    return (
      <section className="band page">
        <div className="wrap">
          {ready ? (
            <>
              <h1 className="page-title"><T sw="Bidhaa haikupatikana" en="Product not found" /></h1>
              <p className="muted"><T sw="Huenda imeondolewa au kiungo si sahihi." en="It may have been removed, or the link is wrong." /></p>
              <a className="btn wa" href="#/bidhaa"><T sw="Tazama bidhaa zote" en="See all products" /></a>
            </>
          ) : (
            <p className="muted" role="status"><T sw="Inapakia…" en="Loading…" /></p>
          )}
        </div>
      </section>
    )
  }

  const related = products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4)

  return (
    <>
      <section className="band page">
        <div className="wrap">
          <nav className="crumbs" aria-label={t({ sw: 'Mahali ulipo', en: 'Breadcrumb' })}>
            <a href="#top"><T sw="Nyumbani" en="Home" /></a> <span aria-hidden="true">/</span>{' '}
            <a href="#/bidhaa"><T sw="Bidhaa" en="Products" /></a> <span aria-hidden="true">/</span> {p.name}
          </nav>

          <article className="pd">
            <div className="pd-image">
              {p.image ? <img src={p.image} alt={p.name} /> : <Jar color={p.color} />}
            </div>
            <div className="pd-info">
              <span className="tag">
                {t(categories[p.category] ?? '')}
                {p.size ? ` · ${p.size}` : ''}
              </span>
              <h1 className="page-title">{p.name}</h1>
              <p className="pd-desc">{t(p.description)}</p>

              {p.usage && (
                <div className="pd-block">
                  <h2><T sw="Matumizi" en="How to use" /></h2>
                  <p>{t(p.usage)}</p>
                </div>
              )}
              {p.caution && (
                <div className="pd-block pd-caution">
                  <h2><T sw="Tahadhari" en="Caution" /></h2>
                  <p>{t(p.caution)}</p>
                </div>
              )}

              <div className="pd-order">
                <AddToCart product={p} />
                <a className="btn ghost green" href={waLink(orderMessage(p.name))} data-product={p.id}>
                  <WhatsAppIcon />
                  <T sw="Uliza kwa WhatsApp" en="Ask on WhatsApp" />
                </a>
              </div>
              <p className="small">
                <T
                  sw="Tutakupigia kuthibitisha bei na usafirishaji baada ya kuagiza. Bidhaa hii ni ya asili na haichukui nafasi ya matibabu ya hospitali."
                  en="We call you to confirm the price and delivery after you order. This is a traditional product and does not replace hospital care."
                />
              </p>
            </div>
          </article>
        </div>
      </section>

      <Reviews product={p} />

      {related.length > 0 && (
        <section className="band">
          <div className="wrap">
            <div className="prodhead">
              <h2><T sw="Bidhaa nyingine" en="More products" /></h2>
              <a className="btn ghost green" href="#/bidhaa"><T sw="Tazama zote" en="See all" /></a>
            </div>
            <div className="grid">
              {related.map((x) => (
                <ProductCard key={x.id} product={x} categories={categories} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
