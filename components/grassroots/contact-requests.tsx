"use client"

import { useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { BadgeCheck, Check, Loader2, X } from "lucide-react"
import { toast } from "sonner"
import { type MyGrassroots, PARTNER_TYPE_LABEL, post } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

/** A player's incoming contact requests from partners, with accept/decline. */
export function ContactRequests({ requests, onChange, limit }: { requests: MyGrassroots["requests"]; onChange: () => void; limit?: number }) {
  const [busy, setBusy] = useState<string | null>(null)
  const list = limit ? requests.slice(0, limit) : requests

  async function decide(id: string, decision: "accept" | "decline", name: string) {
    setBusy(id + decision)
    try {
      await post(`/grassroots/me/requests/${id}/${decision}`)
      toast.success(decision === "accept" ? `${name} can now see your email` : "Request declined")
      onChange()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setBusy(null)
    }
  }

  if (!list.length) return <p className="text-sm text-muted-foreground">No requests yet. Upload clips to get noticed.</p>

  return (
    <ul className="space-y-3">
      {list.map((r) => (
        <li key={r.id} className={cn("rounded-2xl border p-4", r.status === "pending" && "border-violet-500/40 bg-violet-500/5")}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500 text-xs font-extrabold text-white">
              {r.partner.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 font-semibold">
                {r.partner.name}
                {r.partner.status === "verified" && <BadgeCheck className="h-4 w-4 text-violet-500" aria-label="Verified partner" />}
              </p>
              <p className="text-xs text-muted-foreground">
                {PARTNER_TYPE_LABEL[r.partner.type]}
                {r.partner.city && ` · ${r.partner.city}`} · {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}
              </p>
            </div>
            {r.status !== "pending" && (
              <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold uppercase", r.status === "accepted" ? "bg-emerald-500/15 text-emerald-600" : "bg-muted text-muted-foreground")}>
                {r.status === "accepted" ? "Shared" : "Declined"}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm">{r.message}</p>
          {r.status === "pending" && (
            <div className="mt-3 flex gap-2">
              <button
                disabled={!!busy}
                onClick={() => decide(r.id, "accept", r.partner.name)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-lime px-4 text-sm font-bold text-pitch-night disabled:opacity-60"
              >
                {busy === r.id + "accept" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Share my email
              </button>
              <button
                disabled={!!busy}
                onClick={() => decide(r.id, "decline", r.partner.name)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold disabled:opacity-60"
              >
                <X className="h-4 w-4" /> Decline
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
