import { useEffect, useState } from 'react'
import { T, useT } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'
import { Jar } from '../Icons.jsx'

const MAX_MB = 3

/** A Swahili + English pair of inputs side by side. */
function Pair({ label, name, product, errors, required, rows = 3 }) {
  return (
    <fieldset className="pf-pair">
      <legend>{label}{required && ' *'}</legend>
      {['sw', 'en'].map((l) => (
        <label key={l}>
          <span>{l === 'sw' ? 'Kiswahili' : 'English'}</span>
          <textarea
            name={`${name}_${l}`}
            rows={rows}
            required={required}
            defaultValue={product?.[name]?.[l] ?? ''}
            aria-invalid={errors[`${name}_${l}`] ? 'true' : undefined}
          />
          {errors[`${name}_${l}`] && <small className="pf-err">{errors[`${name}_${l}`]}</small>}
        </label>
      ))}
    </fieldset>
  )
}

export default function ProductForm({ product, categories, onCancel, onSaved, onError }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [color, setColor] = useState(product?.color ?? '#1e5631')
  const [preview, setPreview] = useState(product?.image ?? null)
  const [removeImage, setRemoveImage] = useState(false)

  // Free the object URL made for a picked file.
  useEffect(() => () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  function pickImage(e) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrors((x) => ({ ...x, image: t({ sw: `Picha isizidi MB ${MAX_MB}.`, en: `Image must be under ${MAX_MB} MB.` }) }))
      e.target.value = ''
      return
    }
    setErrors(({ image, ...rest }) => rest)
    setRemoveImage(false)
    setPreview(URL.createObjectURL(file))
  }

  function clearImage(form) {
    form.elements.image.value = ''
    setPreview(null)
    setRemoveImage(true)
  }

  async function submit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (product) form.set('id', product.dbId)
    form.set('is_active', e.currentTarget.elements.is_active.checked ? '1' : '0')
    if (removeImage) form.set('remove_image', '1')
    if (!e.currentTarget.elements.image.files.length) form.delete('image')

    setBusy(true)
    setErrors({})
    setMessage(null)
    try {
      const { product: saved } = await api.saveProduct(form)
      onSaved(saved, !product)
    } catch (err) {
      setBusy(false)
      if (err.status === 422) {
        setErrors(err.data.fields ?? (err.data.field ? { [err.data.field]: err.message } : {}))
        setMessage(err.message)
      } else {
        onError(err)
      }
    }
  }

  return (
    <form className="pf" onSubmit={submit}>
      <div className="dash-head">
        <h1>{product ? <T sw="Hariri bidhaa" en="Edit product" /> : <T sw="Bidhaa mpya" en="New product" />}</h1>
      </div>

      {message && <p className="admin-note error" role="alert">{message}</p>}

      <div className="pf-grid">
        <div className="pf-image">
          <div className="dash-thumb big">
            {preview ? <img src={preview} alt="" /> : <Jar color={color} />}
          </div>
          <label className="btn ghost pf-file">
            <T sw="Chagua picha" en="Choose image" />
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={pickImage} />
          </label>
          {preview && (
            <button type="button" className="linkish" onClick={(e) => clearImage(e.currentTarget.form)}>
              <T sw="Ondoa picha" en="Remove image" />
            </button>
          )}
          <small className="muted"><T sw={`JPG, PNG au WebP, hadi MB ${MAX_MB}.`} en={`JPG, PNG or WebP, up to ${MAX_MB} MB.`} /></small>
          {errors.image && <small className="pf-err">{errors.image}</small>}
        </div>

        <div className="pf-fields">
          <label>
            <span><T sw="Jina la bidhaa" en="Product name" /> *</span>
            <input name="name" required maxLength={150} defaultValue={product?.name ?? ''} aria-invalid={errors.name ? 'true' : undefined} />
            {errors.name && <small className="pf-err">{errors.name}</small>}
          </label>

          <div className="pf-row">
            <label>
              <span><T sw="Kundi" en="Category" /> *</span>
              <select name="category" required defaultValue={product?.category ?? categories[0]?.id ?? ''}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{t(c)}</option>
                ))}
              </select>
              {errors.category && <small className="pf-err">{errors.category}</small>}
            </label>
            <label>
              <span><T sw="Ujazo" en="Size" /></span>
              <input name="size" maxLength={60} placeholder="100 ml" defaultValue={product?.size ?? ''} />
            </label>
          </div>

          <div className="pf-row">
            <label>
              <span><T sw="Rangi ya chupa (bila picha)" en="Jar colour (no image)" /></span>
              <input type="color" name="color" value={color} onChange={(e) => setColor(e.target.value)} />
            </label>
            <label>
              <span><T sw="Mpangilio" en="Display order" /></span>
              <input type="number" name="sort_order" step="1" defaultValue={product?.sortOrder ?? ''} placeholder={t({ sw: 'Mwisho', en: 'Last' })} />
            </label>
          </div>

          <label className="pf-check">
            <input type="checkbox" name="is_active" defaultChecked={product?.isActive ?? true} />
            <span><T sw="Onyesha kwenye tovuti" en="Show on the website" /></span>
          </label>
        </div>
      </div>

      <Pair label={t({ sw: 'Maelezo', en: 'Description' })} name="description" product={product} errors={errors} required rows={4} />
      <Pair label={t({ sw: 'Matumizi', en: 'How to use' })} name="usage" product={product} errors={errors} rows={2} />
      <Pair label={t({ sw: 'Tahadhari', en: 'Caution' })} name="caution" product={product} errors={errors} rows={2} />

      <p className="small muted">
        <T
          sw="Eleza viungo, matumizi ya kitamaduni na maelekezo. Usiseme bidhaa inatibu ugonjwa fulani."
          en="Describe ingredients, traditional use and directions. Don't claim a product cures a named disease."
        />
      </p>

      <div className="pf-actions">
        <button className="btn wa" type="submit" disabled={busy}>
          {busy ? <T sw="Inahifadhi…" en="Saving…" /> : <T sw="Hifadhi" en="Save" />}
        </button>
        <button className="btn ghost" type="button" onClick={onCancel} disabled={busy}>
          <T sw="Ghairi" en="Cancel" />
        </button>
      </div>
    </form>
  )
}
