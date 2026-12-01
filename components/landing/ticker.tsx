"use client"

const fixtures = [
  ["Lekki Lions", "2 – 1", "Yaba Hawks"],
  ["Surulere Stars", "0 – 0", "Ikeja United"],
  ["Ajah Arrows", "3 – 2", "Unilag Rangers"],
  ["VI Vipers", "Sat 5PM", "Gbagada Giants"],
  ["Ikoyi Eagles", "1 – 4", "Festac Falcons"],
  ["Magodo Mavericks", "Sun 4PM", "Ogba Owls"],
  ["Ilupeju Jets", "2 – 2", "Maryland Mighty"],
]

/** Infinite marquee of illustrative fixtures and results. */
export function Ticker() {
  const row = [...fixtures, ...fixtures]
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-lime py-4 text-pitch-night">
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {row.map(([h, s, a], i) => (
          <div key={i} className="flex items-center gap-3 whitespace-nowrap font-display text-sm font-bold uppercase tracking-wide">
            <span>{h}</span>
            <span className="rounded-md bg-pitch-night px-2 py-0.5 text-xs text-lime">{s}</span>
            <span>{a}</span>
            <span className="ml-6 text-pitch-night/30">●</span>
          </div>
        ))}
      </div>
    </div>
  )
}
