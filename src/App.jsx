import { useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Chimati from './components/Chimati.jsx'
import Products from './components/Products.jsx'
import Services from './components/Services.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppFab from './components/WhatsAppFab.jsx'
import Admin from './components/admin/Admin.jsx'
import ProductsPage from './pages/ProductsPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import CartPage from './pages/CartPage.jsx'
import { trackPageView, trackWhatsAppClicks } from './lib/track.js'

function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

function Home() {
  return (
    <>
      <Hero />
      <About />
      <Chimati />
      <Products />
      <Services />
      <Contact />
    </>
  )
}

// Public routes: #/bidhaa (all products), #/bidhaa/<id> (one product), #/mawasiliano (contact),
// #/kikapu (cart and checkout);
// any other hash is the homepage,
// where plain hashes like #huduma are section anchors.
function Site({ hash }) {
  useEffect(() => {
    trackPageView()
    return trackWhatsAppClicks()
  }, [])

  // New page: start at the top. Section anchor: scroll to it once the homepage has rendered
  // (needed when coming from a product page, where the section doesn't exist yet).
  useEffect(() => {
    if (hash.startsWith('#/')) window.scrollTo({ top: 0, behavior: 'instant' })
    else if (hash.length > 1) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  const product = hash.match(/^#\/bidhaa\/(.+)$/)
  let page = <Home />
  if (product) page = <ProductPage id={decodeURIComponent(product[1])} />
  else if (hash === '#/bidhaa') page = <ProductsPage />
  else if (hash === '#/mawasiliano') page = <ContactPage />
  else if (hash === '#/kikapu') page = <CartPage />

  return (
    <>
      <Nav hash={hash} />
      <main>{page}</main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}

export default function App() {
  const hash = useHash()
  if (hash.startsWith('#/admin')) return <Admin route={hash.slice('#/admin'.length).replace(/^\//, '')} />
  return <Site hash={hash} />
}
