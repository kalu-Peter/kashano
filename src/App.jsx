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
import AdminLogin from './components/AdminLogin.jsx'

function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export default function App() {
  const hash = useHash()

  if (hash === '#/admin') {
    return <AdminLogin />
  }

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
