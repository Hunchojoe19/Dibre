"use client"

import { useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Camera, ImagePlus, Loader2, RotateCcw, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { TeamCrest } from "@/components/match/team-crest"
import { del, uploadTeamLogo } from "@/lib/dibre-api"
import { LOGO_ACCEPT, prepareLogo } from "@/lib/image"
import { cn } from "@/lib/utils"

/**
 * Drop zone for choosing a logo before the team exists (create page).
 * Hands back a ready-to-upload square image + a preview URL.
 */
export function LogoDropzone({
  value,
  onChange,
}: {
  value: { blob: Blob; url: string } | null
  onChange: (v: { blob: Blob; url: string } | null) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)

  async function take(file?: File | null) {
    if (!file) return
    setBusy(true)
    try {
      const blob = await prepareLogo(file)
      if (value) URL.revokeObjectURL(value.url)
      onChange({ blob, url: URL.createObjectURL(blob) })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't use that image")
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div>
      <span className="text-sm font-semibold">Team logo</span>
      <span className="ml-2 text-xs text-muted-foreground">Optional — we&apos;ll make a badge if you skip this</span>
      <div
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          take(e.dataTransfer.files?.[0])
        }}
        onClick={() => input.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        className={cn(
          "mt-2 flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition-all",
          drag ? "scale-[1.01] border-lime bg-lime/10" : "hover:border-lime/60 hover:bg-muted/50",
        )}
      >
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-muted">
          <AnimatePresence mode="wait">
            {busy ? (
              <motion.span key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </motion.span>
            ) : value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <motion.img key={value.url} src={value.url} alt="Logo preview" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="h-full w-full object-contain p-1" />
            ) : (
              <motion.span key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <ImagePlus className="h-6 w-6 text-muted-foreground" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{value ? "Logo ready" : drag ? "Drop it here" : "Upload your logo"}</p>
          <p className="text-xs text-muted-foreground">PNG, JPG, WEBP or GIF · square works best · we&apos;ll resize it</p>
        </div>
        {value ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              URL.revokeObjectURL(value.url)
              onChange(null)
            }}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-red-500"
            aria-label="Remove logo"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <span className="hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold sm:inline-flex">
            <Upload className="h-3.5 w-3.5" /> Browse
          </span>
        )}
      </div>
      <input ref={input} type="file" accept={LOGO_ACCEPT} className="hidden" onChange={(e) => take(e.target.files?.[0])} />
    </div>
  )
}

/** Team crest that captains/managers can click to upload or remove a logo (team page header). */
export function EditableTeamCrest({
  team,
  canEdit,
  onChanged,
  className,
}: {
  team: { id: string; name: string; shortName?: string | null; logoUrl?: string | null; primaryColor?: string | null }
  canEdit: boolean
  onChanged: () => void
  className?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function upload(file?: File | null) {
    if (!file) return
    setBusy(true)
    try {
      const blob = await prepareLogo(file)
      await uploadTeamLogo(team.id, blob)
      toast.success("Logo updated")
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't upload logo")
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }

  async function remove() {
    setBusy(true)
    try {
      await del(`/teams/${team.id}/logo`)
      toast.success("Logo removed — using the generated badge")
      onChanged()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't remove logo")
    } finally {
      setBusy(false)
    }
  }

  if (!canEdit) return <TeamCrest team={team} className={className} />

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="group relative rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-lime"
        aria-label={team.logoUrl ? "Change team logo" : "Upload team logo"}
        title={team.logoUrl ? "Change logo" : "Upload a logo"}
      >
        <TeamCrest team={team} className={cn(className, "transition-all duration-300", busy && "opacity-40")} />
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-3xl bg-black/55 text-xs font-semibold text-white opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Camera className="h-6 w-6" />
          {team.logoUrl ? "Change logo" : "Upload logo"}
        </span>
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </span>
        )}
        <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-lime text-pitch-night shadow-lg ring-4 ring-pitch-night transition-transform group-hover:scale-110">
          <Camera className="h-4 w-4" />
        </span>
      </button>
      {team.logoUrl && (
        <button type="button" onClick={remove} disabled={busy} className="inline-flex items-center gap-1 text-xs text-white/60 hover:text-white">
          <RotateCcw className="h-3 w-3" /> Use generated badge
        </button>
      )}
      <input ref={input} type="file" accept={LOGO_ACCEPT} className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
    </div>
  )
}
