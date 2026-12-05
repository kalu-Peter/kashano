import { useCallback, useEffect, useState } from 'react'
import { T, useT } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'
import { Jar } from '../Icons.jsx'
import ProductForm from './ProductForm.jsx'

export default function ProductsPage({ onAuthError }) {
  const t = useT()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null) // null = list, {} = new product, product = edit
  const [notice, setNotice] = useState(null)

  const guard = useCallback(
    (err) => {
      onAuthError(err)
      setError(err.message)
    },
    [onAuthError],
  )

  const load = useCallback(() => {
    api.adminProducts().then(setData).catch(guard)
  }, [guard])

  useEffect(load, [load])

  async function remove(p) {
    const ok = window.confirm(t({ sw: `Futa "${p.name}"? Hatua hii haiwezi kurudishwa.`, en: `Delete "${p.name}"? This cannot be undone.` }))
    if (!ok) return
    try {
      await api.deleteProduct(p.dbId)
      setNotice({ sw: `"${p.name}" imefutwa.`, en: `"${p.name}" was deleted.` })
      load()
    } catch (err) {
      guard(err)
    }
  }

  function saved(product, isNew) {
    setEditing(null)
    setNotice(isNew
      ? { sw: `"${product.name}" imeongezwa.`, en: `"${product.name}" was added.` }
      : { sw: `"${product.name}" imehifadhiwa.`, en: `"${product.name}" was saved.` })
    load()
  }

  const catName = (slug) => t(data?.categories.find((c) => c.id === slug) ?? slug)

  if (editing) {
    return (
      <ProductForm
        product={editing.dbId ? editing : null}
        categories={data?.categories ?? []}
        onCancel={() => setEditing(null)}
        onSaved={saved}
        onError={guard}
      />
    )
  }

  return (
    <>
      {error && <p className="admin-note error" role="alert">{error}</p>}
      {notice && <p className="admin-note" role="status">{t(notice)}</p>}

      <div className="dash-head">
        <h1><T sw="Bidhaa" en="Products" /></h1>
        <button className="btn wa" type="button" onClick={() => { setNotice(null); setEditing({}) }}>
          + <T sw="Ongeza bidhaa" en="Add product" />
        </button>
      </div>

      {!data && !error && <p className="muted"><T sw="Inapakia…" en="Loading…" /></p>}
      {data && data.products.length === 0 && (
        <p className="muted"><T sw="Bado hakuna bidhaa. Ongeza ya kwanza." en="No products yet. Add the first one." /></p>
      )}

      {data && data.products.length > 0 && (
        <ul className="dash-list">
          {data.products.map((p) => (
            <li key={p.dbId} className={p.isActive ? '' : 'is-hidden'}>
              <div className="dash-thumb">
                {p.image ? <img src={p.image} alt="" /> : <Jar color={p.color} />}
              </div>
              <div className="dash-info">
                <b>{p.name}</b>
                <span>
                  {catName(p.category)}
                  {p.size ? ` · ${p.size}` : ''}
                  {!p.isActive && <> · <em><T sw="Imefichwa" en="Hidden" /></em></>}
                </span>
              </div>
              <div className="dash-actions">
                <button type="button" className="btn ghost" onClick={() => { setNotice(null); setEditing(p) }}>
                  <T sw="Hariri" en="Edit" />
                </button>
                <button type="button" className="btn ghost danger" onClick={() => remove(p)}>
                  <T sw="Futa" en="Delete" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
