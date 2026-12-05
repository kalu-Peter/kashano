import { useEffect, useState } from 'react'
import { categories as fallbackCategories, products as fallbackProducts } from '../data/products.js'
import { api } from './api.js'

// Products come from the admin database (fetched once per visit and shared by every page).
// Until it answers, or if it can't be reached (e.g. static hosting), the bundled list is used.

const fallback = { categories: fallbackCategories, products: fallbackProducts }
let cache = null
let request = null

function load() {
  request ??= api
    .catalogue()
    .then(({ categories, products }) => {
      const cats = { all: fallbackCategories.all }
      for (const c of categories) cats[c.id] = { sw: c.sw, en: c.en }
      cache = { categories: cats, products }
      return cache
    })
    .catch(() => {
      cache = fallback
      return cache
    })
  return request
}

/** { categories, products, ready } – ready is false until the database (or the fallback) has answered. */
export function useCatalogue() {
  const [data, setData] = useState(cache)

  useEffect(() => {
    if (cache) return
    let live = true
    load().then((d) => live && setData(d))
    return () => { live = false }
  }, [])

  return data ? { ...data, ready: true } : { ...fallback, ready: false }
}
