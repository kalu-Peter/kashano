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

function Site() {
  useEffect(() => {
    trackPageView()
    return trackWhatsAppClicks()
  }, [])

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Chimati />
        <Products />
        <Services />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}

export default function App() {
  const hash = useHash()
  if (hash.startsWith('#/admin')) return <Admin route={hash.slice('#/admin'.length).replace(/^\//, '')} />
  return <Site />
}
