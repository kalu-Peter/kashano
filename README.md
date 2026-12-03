# Kashano Herbal Medicine Centre – website

React + Vite, Swahili first with an English toggle.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
npm run preview  # serve the build locally
```

## Where things are

| What | File |
|---|---|
| Products (names, descriptions, usage, cautions) | `src/data/products.js` |
| Phones, addresses, mission, services, WhatsApp order number | `src/data/site.js` |
| WhatsApp link + pre-filled messages | `src/lib/whatsapp.js` |
| Language switch (`<T sw en />`, `useT()`) | `src/context/LangContext.jsx` |
| Page sections | `src/components/*.jsx` |
| All styles + colour tokens | `src/index.css` |
| Logo / static images | `public/` |

### Adding a product photo
Put the image in `public/products/` and add `image: '/products/name.jpg'` to that product in `products.js`. The placeholder jar is replaced automatically.

### Bilingual text
Every string is a `{ sw, en }` pair. Inline text uses `<T sw="..." en="..." />`; data uses `const t = useT(); t(pair)`.

## Content rules (keep the site and future app store-safe)
- Describe ingredients, traditional use and directions. Don't claim a product cures a named disease.
- Keep the caution lines and the footer health notice.
- Add Council / TMDA registration numbers to products once the client provides them.

## To confirm with the client
- Founder name (DK Kashano Kashano vs Hamisi Kibwana on older materials)
- Which number receives orders (`ORDER_NUMBER` in `site.js`)
- P.O. Box 243 vs 735
- Prices, product photos, registration numbers

## Deploy
`npm run build`, then upload `dist/` to any static host (Netlify, Vercel, cPanel `public_html`).
