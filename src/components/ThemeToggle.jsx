import { useT } from '../context/LangContext.jsx'
import { useTheme } from '../lib/theme.js'
import { MoonIcon, SunIcon } from './Icons.jsx'

// Sun / moon button that switches between light and dark mode.
export default function ThemeToggle() {
  const t = useT()
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      className="lang theme-btn"
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={t({ sw: 'Hali ya giza', en: 'Dark mode' })}
      title={dark ? t({ sw: 'Badili kuwa mwanga', en: 'Switch to light' }) : t({ sw: 'Badili kuwa giza', en: 'Switch to dark' })}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}
