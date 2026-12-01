import { cn } from "@/lib/utils"

type CrestTeam = { name: string; shortName?: string | null; logoUrl?: string | null; primaryColor?: string | null }

const FALLBACK = ["#F59E0B", "#3B82F6", "#EF4444", "#10B981", "#8B5CF6", "#EC4899", "#14B8A6", "#F97316"]

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, v + amt))
  return `#${((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, "0")}`
}

export const initials = (t: CrestTeam) =>
  (t.shortName || t.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 3)).toUpperCase()

export const teamColor = (t: CrestTeam) => t.primaryColor || FALLBACK[hash(t.name) % FALLBACK.length]

/**
 * Team logo. Uses the uploaded logo when there is one, otherwise draws a
 * shield crest from the team's colour and initials (pattern varies per team).
 */
export function TeamCrest({ team, className }: { team: CrestTeam; className?: string }) {
  if (team.logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={team.logoUrl} alt={`${team.name} logo`} className={cn("h-12 w-12 object-contain", className)} />
  }
  const color = teamColor(team)
  const dark = shade(color, -70)
  const id = `crest-${hash(team.name)}`
  const pattern = hash(team.name) % 4
  const text = initials(team)
  return (
    <svg viewBox="0 0 64 72" className={cn("h-12 w-12 drop-shadow-md", className)} role="img" aria-label={`${team.name} crest`}>
      <defs>
        <clipPath id={id}>
          <path d="M32 2 L60 10 V34 C60 52 47 64 32 70 C17 64 4 52 4 34 V10 Z" />
        </clipPath>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(color, 25)} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="64" height="72" fill={`url(#${id}-g)`} />
        {pattern === 0 && [8, 24, 40, 56].map((x) => <rect key={x} x={x} y="0" width="8" height="72" fill={dark} opacity="0.35" />)}
        {pattern === 1 && <path d="M0 0 L64 72 V40 L28 0 Z" fill={dark} opacity="0.35" />}
        {pattern === 2 && <rect x="0" y="0" width="32" height="72" fill={dark} opacity="0.3" />}
        {pattern === 3 && <path d="M0 28 H64 V40 H0 Z" fill="#fff" opacity="0.25" />}
        <rect width="64" height="16" fill={dark} opacity="0.55" />
      </g>
      <path d="M32 2 L60 10 V34 C60 52 47 64 32 70 C17 64 4 52 4 34 V10 Z" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.5" />
      <circle cx="32" cy="9" r="2.2" fill="#fff" opacity="0.9" />
      <text
        x="32"
        y="44"
        textAnchor="middle"
        fontFamily="var(--font-display), system-ui, sans-serif"
        fontWeight="800"
        fontSize={text.length > 2 ? 15 : 19}
        fill="#fff"
        letterSpacing="-0.5"
      >
        {text}
      </text>
    </svg>
  )
}
