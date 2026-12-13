import { useEffect, useState } from 'react'

// Light / dark theme. With no saved choice the site follows the device setting.
// A saved choice is applied before React loads by the inline script in index.html (no white flash).
// Colours switch through color-scheme + the light-dark() tokens in index.css.

const KEY = 'kashano-theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')

function saved() {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

/** { theme: 'light' | 'dark', toggle } */
export function useTheme() {
  const [choice, setChoice] = useState(saved)
  const [systemDark, setSystemDark] = useState(media.matches)

  useEffect(() => {
    const onChange = (e) => setSystemDark(e.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  // Keep every toggle on the page (site nav, admin bar) in step.
  useEffect(() => {
    const onSet = () => setChoice(saved() ?? document.documentElement.dataset.theme ?? null)
    window.addEventListener('kashano-theme', onSet)
    return () => window.removeEventListener('kashano-theme', onSet)
  }, [])

  const theme = choice ?? (systemDark ? 'dark' : 'light')

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem(KEY, next) } catch { /* private mode: lasts for this page only */ }
    setChoice(next)
    window.dispatchEvent(new Event('kashano-theme'))
  }

  return { theme, toggle }
}
