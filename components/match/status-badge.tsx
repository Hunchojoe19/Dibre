import { cn } from "@/lib/utils"
import type { MatchStatus } from "@/lib/dibre-api"

const styles: Record<MatchStatus, { label: string; cls: string }> = {
  live: { label: "Live", cls: "bg-red-500 text-white" },
  scheduled: { label: "Scheduled", cls: "bg-lime text-pitch-night" },
  pending: { label: "Awaiting reply", cls: "bg-amber-400/15 text-amber-500 ring-1 ring-amber-400/40" },
  open: { label: "Open challenge", cls: "bg-sky-400/15 text-sky-500 ring-1 ring-sky-400/40" },
  completed: { label: "Full time", cls: "bg-slate-500/15 text-slate-500 ring-1 ring-slate-400/30 dark:text-slate-300" },
  disputed: { label: "Disputed", cls: "bg-orange-500/15 text-orange-500 ring-1 ring-orange-400/40" },
  declined: { label: "Declined", cls: "bg-slate-500/10 text-slate-400" },
  cancelled: { label: "Cancelled", cls: "bg-slate-500/10 text-slate-400 line-through" },
}

export function StatusBadge({ status, className }: { status: MatchStatus; className?: string }) {
  const s = styles[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider", s.cls, className)}>
      {status === "live" && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
        </span>
      )}
      {s.label}
    </span>
  )
}

export function liveMinute(startedAt: string | null, duration = 90) {
  if (!startedAt) return null
  const m = Math.floor((Date.now() - new Date(startedAt).getTime()) / 60000) + 1
  return m > duration ? `${duration}+'` : `${Math.max(1, m)}'`
}
