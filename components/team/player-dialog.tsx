"use client"

import { useEffect, useState } from "react"
import { Crown, Loader2, Shield, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, fieldClass, GhostButton, PrimaryButton } from "@/components/app/page-header"
import { del, patch, type Player, POSITION_LABEL, POSITIONS } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

/** Edit a player's details, hand them the captain's or vice captain's armband, or remove them. */
export function EditPlayerDialog({
  teamId,
  player,
  color,
  currentCaptain,
  currentViceCaptain,
  onClose,
  onSaved,
}: {
  teamId: string
  player: Player | null
  color: string
  currentCaptain?: Player
  currentViceCaptain?: Player
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState("")
  const [position, setPosition] = useState("CM")
  const [num, setNum] = useState("")
  const [captain, setCaptain] = useState(false)
  const [viceCaptain, setViceCaptain] = useState(false)
  const [busy, setBusy] = useState<null | "save" | "delete">(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!player) return
    setName(player.name)
    setPosition(player.position)
    setNum(player.jerseyNumber != null ? String(player.jerseyNumber) : "")
    setCaptain(player.isCaptain)
    setViceCaptain(player.isViceCaptain)
    setConfirmDelete(false)
  }, [player])

  if (!player) return null

  const takingArmband = captain && !player.isCaptain && currentCaptain && currentCaptain.id !== player.id
  const takingVice = viceCaptain && !player.isViceCaptain && currentViceCaptain && currentViceCaptain.id !== player.id

  async function save() {
    setBusy("save")
    try {
      await patch(`/teams/${teamId}/players/${player!.id}`, {
        name,
        position,
        jerseyNumber: num === "" ? null : Number(num),
        isCaptain: captain,
        isViceCaptain: viceCaptain,
      })
      if (captain && !player!.isCaptain) {
        toast.success(takingArmband ? `${name} is now captain · ${currentCaptain!.name} is vice captain` : `${name} is now captain`)
      } else if (viceCaptain && !player!.isViceCaptain) {
        toast.success(`${name} is now vice captain`)
      } else {
        toast.success("Player updated")
      }
      onSaved()
      onClose()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't save")
    } finally {
      setBusy(null)
    }
  }

  async function remove() {
    if (!confirmDelete) return setConfirmDelete(true)
    setBusy("delete")
    try {
      await del(`/teams/${teamId}/players/${player!.id}`)
      toast.success(`${player!.name} removed from the squad`)
      onSaved()
      onClose()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't remove player")
    } finally {
      setBusy(null)
    }
  }

  return (
    <Dialog open={!!player} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl font-display text-lg font-extrabold text-white" style={{ background: color }}>
              {num || "–"}
              {captain && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-black text-pitch-night ring-2 ring-background">C</span>
              )}
              {!captain && viceCaptain && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-400 text-[9px] font-black text-pitch-night ring-2 ring-background">VC</span>
              )}
            </span>
            <div className="text-left">
              <DialogTitle className="font-display">Edit player</DialogTitle>
              <DialogDescription>{POSITION_LABEL[position]}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <Field label="Name">
            <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <div className="grid grid-cols-[1fr_110px] gap-3">
            <Field label="Position">
              <select className={fieldClass} value={position} onChange={(e) => setPosition(e.target.value)}>
                {POSITIONS.map((p) => (
                  <option key={p} value={p}>
                    {p} — {POSITION_LABEL[p]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Shirt no.">
              <input type="number" min={0} max={99} className={fieldClass} value={num} onChange={(e) => setNum(e.target.value)} />
            </Field>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() =>
                setCaptain((c) => {
                  const next = !c
                  if (next) setViceCaptain(false)
                  return next
                })
              }
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all",
                captain ? "border-amber-400 bg-amber-400/10 ring-2 ring-amber-400/30" : "hover:bg-muted",
              )}
            >
              <Crown className={cn("h-6 w-6 transition-colors", captain ? "text-amber-500" : "text-muted-foreground")} />
              <span className="flex-1">
                <span className="block font-semibold">Team captain</span>
                <span className="text-xs text-muted-foreground">
                  {takingArmband ? `Takes the armband from ${currentCaptain!.name} (becomes vice captain)` : captain ? "Wears the armband" : "Only one captain per team"}
                </span>
              </span>
              <span className={cn("relative h-6 w-11 rounded-full transition-colors", captain ? "bg-amber-400" : "bg-muted")}>
                <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", captain ? "left-[22px]" : "left-0.5")} />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setViceCaptain((v) => {
                  const next = !v
                  if (next) setCaptain(false)
                  return next
                })
              }
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all",
                viceCaptain ? "border-sky-400 bg-sky-400/10 ring-2 ring-sky-400/30" : "hover:bg-muted",
              )}
            >
              <Shield className={cn("h-6 w-6 transition-colors", viceCaptain ? "text-sky-500" : "text-muted-foreground")} />
              <span className="flex-1">
                <span className="block font-semibold">Vice captain</span>
                <span className="text-xs text-muted-foreground">
                  {takingVice ? `Replaces ${currentViceCaptain!.name} as vice captain` : viceCaptain ? "Steps in when captain is away" : "Only one vice captain per team"}
                </span>
              </span>
              <span className={cn("relative h-6 w-11 rounded-full transition-colors", viceCaptain ? "bg-sky-400" : "bg-muted")}>
                <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", viceCaptain ? "left-[22px]" : "left-0.5")} />
              </span>
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <GhostButton onClick={remove} disabled={!!busy} className={cn("text-red-500", confirmDelete && "border-red-500 bg-red-500 text-white hover:bg-red-600")}>
              {busy === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {confirmDelete ? "Confirm remove" : "Remove"}
            </GhostButton>
            <PrimaryButton className="flex-1" onClick={save} disabled={!!busy || name.trim().length < 2}>
              {busy === "save" && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
            </PrimaryButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
