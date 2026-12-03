import { createContext, useContext, useEffect, useState } from 'react'

const LangContext = createContext({ lang: 'sw', setLang: () => {}, toggle: () => {} })
const KEY = 'kh-lang'

function readSaved() {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'en' || v === 'sw' ? v : 'sw'
  } catch {
    return 'sw'
  }
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(readSaved)

  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem(KEY, lang) } catch { /* storage unavailable */ }
  }, [lang])

  const toggle = () => setLang((l) => (l === 'sw' ? 'en' : 'sw'))

  return <LangContext.Provider value={{ lang, setLang, toggle }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

/** Pick the right string from a { sw, en } pair. */
export function useT() {
  const { lang } = useLang()
  return (pair) => (typeof pair === 'string' ? pair : pair?.[lang] ?? pair?.sw ?? '')
}

/** Inline bilingual text: <T sw="Karibu" en="Welcome" /> */
export function T({ sw, en }) {
  const { lang } = useLang()
  return <>{lang === 'en' ? en : sw}</>
}
