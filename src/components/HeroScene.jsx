import { useMemo } from 'react'

// Seeded random so the far forest looks the same on every load.
function seeded(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

const nearTrees = [
  [30, 0.95], [290, 0.85], [440, 1.05], [700, 0.8], [1080, 1], [1150, 0.85],
]

export default function HeroScene() {
  const farTrees = useMemo(() => {
    const rnd = seeded(7)
    return Array.from({ length: 14 }, (_, i) => {
      const s = 0.55 + rnd() * 0.25
      return { x: i * 88 + rnd() * 30, y: 215 - s * 60, s }
    })
  }, [])

  return (
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e5631" />
          <stop offset="1" stopColor="#3d7d4f" />
        </linearGradient>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb7c9" />
          <stop offset="1" stopColor="#4f8ea3" />
        </linearGradient>
        <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8d9188" />
          <stop offset="1" stopColor="#4c514a" />
        </linearGradient>
        <symbol id="tree" viewBox="0 0 60 100" overflow="visible">
          <rect x="27" y="52" width="6" height="48" rx="2" fill="#3e2a18" />
          <ellipse cx="30" cy="38" rx="26" ry="32" fill="#2e7a3c" />
          <ellipse cx="22" cy="30" rx="13" ry="16" fill="#46a052" />
          <path d="M30 70V30M30 48l-10-10M30 42l10-9" stroke="#1f5a2a" strokeWidth="2" fill="none" />
        </symbol>
      </defs>

      <rect width="1200" height="400" fill="url(#sky)" />
      <circle cx="300" cy="120" r="60" fill="#c9a227" opacity=".85" />
      <path d="M0 250Q200 170 420 220T860 190T1200 210V400H0Z" fill="#4c9058" opacity=".55" />
      <g opacity=".6">
        {farTrees.map((t, i) => (
          <use key={i} href="#tree" x={t.x} y={t.y} width={60 * t.s} height={100 * t.s} />
        ))}
      </g>
      <path d="M0 300Q260 240 520 285T1200 260V400H0Z" fill="#3a8048" />
      <path d="M760 300q120-18 260-6t180 8v40H760Z" fill="url(#lake)" />
      <path d="M790 318h90M900 314h120M960 330h110" stroke="#d6eef4" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      {nearTrees.map(([x, s]) => (
        <use key={x} className="sway" href="#tree" x={x} y={300 - s * 95} width={60 * s} height={100 * s} />
      ))}
      <path d="M0 345Q300 320 600 340T1200 335V400H0Z" fill="#2a6a38" />

      {/* hut */}
      <g transform="translate(150 250)">
        <rect x="0" y="40" width="110" height="60" fill="#c79a6a" />
        <rect x="0" y="40" width="40" height="60" fill="#a77d52" />
        <rect x="48" y="62" width="22" height="38" fill="#3e2a18" />
        <path d="M-20 44L55 0L130 44Z" fill="#d9b25c" />
        <path d="M-20 44L55 0L55 44Z" fill="#b89040" />
      </g>

      {/* mortar and pestle */}
      <g transform="translate(520 270)">
        <ellipse cx="80" cy="128" rx="100" ry="14" fill="#123a20" opacity=".45" />
        <rect x="128" y="-30" width="18" height="110" rx="9" transform="rotate(18 137 25)" fill="#6b4a2b" />
        <path d="M0 40h160l-20 85H20Z" fill="url(#stone)" />
        <ellipse cx="80" cy="40" rx="80" ry="16" fill="#9ea398" />
        <ellipse cx="80" cy="42" rx="64" ry="10" fill="#3a3f38" />
        <path d="M26 30c8-24 30-30 40-14M100 32c10-26 34-26 40-6" stroke="#46a052" strokeWidth="7" fill="none" strokeLinecap="round" />
      </g>

      {/* roots basket */}
      <g transform="translate(330 330)">
        <ellipse cx="70" cy="60" rx="90" ry="12" fill="#123a20" opacity=".45" />
        <path d="M0 10h140l-14 50H14Z" fill="#b5873f" />
        <path d="M6 24h128M10 38h120M14 52h112" stroke="#8a6426" strokeWidth="3" />
        <g stroke="#7a4a26" strokeWidth="7" strokeLinecap="round">
          <path d="M14 8l40-18" /><path d="M40 8l50-14" /><path d="M70 8l46-20" /><path d="M96 8l34-10" />
        </g>
      </g>

      {/* jars */}
      <g transform="translate(760 300)">
        <ellipse cx="110" cy="92" rx="140" ry="12" fill="#123a20" opacity=".45" />
        <rect x="0" y="20" width="62" height="72" rx="8" fill="#6e3b12" />
        <rect x="8" y="6" width="46" height="16" rx="3" fill="#c9a227" />
        <rect x="8" y="44" width="46" height="28" fill="#f4ecd8" />
        <rect x="80" y="0" width="70" height="92" rx="10" fill="#3b1e0c" />
        <rect x="92" y="-14" width="46" height="16" rx="3" fill="#c9a227" />
        <rect x="88" y="36" width="54" height="32" fill="#f4ecd8" />
        <rect x="168" y="28" width="58" height="64" rx="8" fill="#9a6a2c" />
        <rect x="176" y="14" width="42" height="16" rx="3" fill="#c9a227" />
        <rect x="174" y="50" width="46" height="24" fill="#f4ecd8" />
        <rect x="8" y="20" width="8" height="66" rx="4" fill="#fff" opacity=".18" />
        <rect x="88" y="4" width="8" height="82" rx="4" fill="#fff" opacity=".18" />
      </g>
    </svg>
  )
}
