export function WhatsAppIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z"
      />
    </svg>
  )
}

export function CartIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
      <circle cx="10" cy="20" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="17" cy="20" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function SunIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

export function MoonIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  )
}

export function PinIcon({ color = 'var(--green)' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path fill={color} d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
    </svg>
  )
}

export function ServiceIcon({ name, color }) {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill={color} />
      {name === 'person' && (
        <path d="M12 26c0-6 4-10 8-10s8 4 8 10M20 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="#fff" strokeWidth="2.4" fill="none" />
      )}
      {name === 'sprout' && (
        <path d="M20 30V14M20 20c-6 0-8-4-8-8 5 0 8 3 8 8Zm0 2c5 0 8-3 8-8-5 0-8 3-8 8Z" stroke="#fff" strokeWidth="2.4" fill="none" />
      )}
      {name === 'star' && <path d="M20 9l3 7 7 .6-5.4 4.6 1.7 7L20 24.5 13.7 28l1.7-7L10 16.6l7-.6Z" fill="#fff" />}
    </svg>
  )
}

/** Placeholder product jar until real photos are added. */
export function Jar({ color }) {
  return (
    <svg width="90" height="120" viewBox="0 0 90 120" aria-hidden="true">
      <ellipse cx="45" cy="114" rx="38" ry="5" fill="#000" opacity=".12" />
      <rect x="22" y="6" width="46" height="16" rx="3" fill="#c9a227" />
      <rect x="10" y="20" width="70" height="94" rx="12" fill={color} />
      <rect x="18" y="48" width="54" height="38" rx="3" fill="#f7f1e1" />
      <path d="M45 56c-8 6-8 16 0 22 8-6 8-16 0-22Z" fill="#2e7a3c" />
      <rect x="16" y="26" width="7" height="80" rx="3.5" fill="#fff" opacity=".2" />
    </svg>
  )
}
