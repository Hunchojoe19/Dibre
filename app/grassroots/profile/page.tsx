"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { Bookmark, Check, ExternalLink, Eye, Film, Loader2, Lock, Trash2, Upload, UserRound, X } from "lucide-react"
import { toast } from "sonner"
import { AppPage } from "@/components/app/app-page"
import { Field, fieldClass, GhostButton, PageHeader, Panel, PrimaryButton } from "@/components/app/page-header"
import { RequireAuth } from "@/components/auth/require-auth"
import { ContactRequests } from "@/components/grassroots/contact-requests"
import { useAuthStore } from "@/lib/auth-store"
import {
  del,
  type MyGrassroots,
  POSITION_LABEL,
  POSITIONS,
  put,
  SKILL_TAGS,
  type TalentClip,
  type TalentProfile,
  uploadWithProgress,
  useApi,
} from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

const VIS = [
  { id: "public", label: "Everyone", desc: "Anyone on Dibre can see your profile" },
  { id: "partners", label: "Partners only", desc: "Only clubs, academies and scouts" },
  { id: "hidden", label: "Hidden", desc: "Only you" },
] as const

function ProfileForm({ initial, onSaved, minAge }: { initial: TalentProfile | null; onSaved: () => void; minAge: number }) {
  const user = useAuthStore((s) => s.user)
  const [f, setF] = useState({
    displayName: initial?.displayName ?? user?.name ?? "",
    position: initial?.position ?? "ST",
    secondaryPosition: initial?.secondaryPosition ?? "",
    strongFoot: initial?.strongFoot ?? "right",
    heightCm: initial?.heightCm ? String(initial.heightCm) : "",
    dateOfBirth: initial?.dateOfBirth ?? "",
    city: initial?.city ?? "",
    bio: initial?.bio ?? "",
    skills: initial?.skills ?? ([] as string[]),
    visibility: initial?.visibility ?? "public",
  })
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))
  const toggleSkill = (s: string) => set("skills", f.skills.includes(s) ? f.skills.filter((x) => x !== s) : f.skills.length >= 6 ? f.skills : [...f.skills, s])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await put("/grassroots/me/profile", {
        displayName: f.displayName,
        position: f.position,
        secondaryPosition: f.secondaryPosition || null,
        strongFoot: f.strongFoot,
        heightCm: f.heightCm ? Number(f.heightCm) : null,
        dateOfBirth: f.dateOfBirth,
        city: f.city || null,
        bio: f.bio || null,
        skills: f.skills,
        visibility: f.visibility,
      })
      toast.success(initial ? "Profile updated" : "Talent profile created — now upload your first clip")
      onSaved()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save profile")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name scouts will see">
          <input required minLength={2} className={fieldClass} value={f.displayName} onChange={(e) => set("displayName", e.target.value)} />
        </Field>
        <Field label="Date of birth" hint={`You must be ${minAge}+ for now.`}>
          <input required type="date" className={fieldClass} value={f.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Main position">
          <select className={fieldClass} value={f.position} onChange={(e) => set("position", e.target.value)}>
            {POSITIONS.map((p) => (
              <option key={p} value={p}>
                {POSITION_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Also plays">
          <select className={fieldClass} value={f.secondaryPosition} onChange={(e) => set("secondaryPosition", e.target.value)}>
            <option value="">—</option>
            {POSITIONS.map((p) => (
              <option key={p} value={p}>
                {POSITION_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Strong foot">
          <select className={fieldClass} value={f.strongFoot} onChange={(e) => set("strongFoot", e.target.value as TalentProfile["strongFoot"])}>
            <option value="right">Right</option>
            <option value="left">Left</option>
            <option value="both">Both</option>
          </select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Area / city">
          <input className={fieldClass} value={f.city} onChange={(e) => set("city", e.target.value)} placeholder="Surulere" />
        </Field>
        <Field label="Height (cm, optional)">
          <input type="number" min={120} max={230} className={fieldClass} value={f.heightCm} onChange={(e) => set("heightCm", e.target.value)} />
        </Field>
      </div>
      <Field label="About you" hint="Your playing style, current team, what you're looking for.">
        <textarea className={cn(fieldClass, "h-24 py-2")} maxLength={600} value={f.bio} onChange={(e) => set("bio", e.target.value)} />
      </Field>
      <div>
        <span className="text-sm font-semibold">Your strengths (up to 6)</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILL_TAGS.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => toggleSkill(s)}
              className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors", f.skills.includes(s) ? "border-lime bg-lime text-pitch-night" : "hover:bg-muted")}
            >
              {f.skills.includes(s) && <Check className="mr-1 inline h-3 w-3" />}
              {s}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="text-sm font-semibold">Who can see your profile</span>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {VIS.map((v) => (
            <button
              type="button"
              key={v.id}
              onClick={() => set("visibility", v.id)}
              className={cn("rounded-2xl border p-3 text-left transition-all", f.visibility === v.id ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "hover:bg-muted")}
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                {v.id === "hidden" && <Lock className="h-3.5 w-3.5" />}
                {v.label}
              </span>
              <span className="text-xs text-muted-foreground">{v.desc}</span>
            </button>
          ))}
        </div>
      </div>
      <PrimaryButton type="submit" className="w-full" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} {initial ? "Save changes" : "Create talent profile"}
      </PrimaryButton>
    </form>
  )
}

function ClipUploader({ onDone }: { onDone: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [skill, setSkill] = useState<string>(SKILL_TAGS[0])
  const [pct, setPct] = useState<number | null>(null)
  const [drag, setDrag] = useState(false)

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  function pick(f?: File | null) {
    if (!f) return
    if (!["video/mp4", "video/quicktime", "video/webm"].includes(f.type)) return toast.error("Choose an MP4, MOV or WEBM video")
    if (f.size > 60 * 1024 * 1024) return toast.error("That video is over 60 MB — trim it to your best 30–60 seconds")
    setFile(f)
    setPreview(URL.createObjectURL(f))
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").slice(0, 80))
  }

  async function upload() {
    if (!file) return
    const form = new FormData()
    form.append("file", file)
    form.append("title", title)
    form.append("skill", skill)
    setPct(0)
    try {
      await uploadWithProgress("/grassroots/me/clips", form, setPct)
      toast.success("Clip uploaded")
      setFile(null)
      setPreview(null)
      setTitle("")
      onDone()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setPct(null)
    }
  }

  return (
    <div>
      {!file ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && input.current?.click()}
          onDragOver={(e) => (e.preventDefault(), setDrag(true))}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => (e.preventDefault(), setDrag(false), pick(e.dataTransfer.files?.[0]))}
          className={cn("flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed p-10 text-center transition-all", drag ? "scale-[1.01] border-lime bg-lime/10" : "hover:border-lime/60 hover:bg-muted/40")}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pitch-night text-lime">
            <Upload className="h-6 w-6" />
          </span>
          <p className="font-semibold">Drop a skill clip here, or click to choose</p>
          <p className="text-xs text-muted-foreground">MP4, MOV or WEBM · up to 60 MB · 30–60 seconds works best</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
          <video src={preview!} controls playsInline className="aspect-video w-full rounded-2xl bg-black" />
          <div className="space-y-3">
            <Field label="Clip title">
              <input className={fieldClass} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weak-foot finishing" />
            </Field>
            <Field label="Skill shown">
              <select className={fieldClass} value={skill} onChange={(e) => setSkill(e.target.value)}>
                {SKILL_TAGS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            {pct !== null ? (
              <div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div className="h-full rounded-full bg-lime" animate={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{pct < 100 ? `Uploading… ${pct}%` : "Processing…"}</p>
              </div>
            ) : (
              <div className="flex gap-2">
                <PrimaryButton className="flex-1" onClick={upload} disabled={title.trim().length < 2}>
                  <Upload className="h-4 w-4" /> Upload clip
                </PrimaryButton>
                <GhostButton onClick={() => (setFile(null), setPreview(null))} aria-label="Cancel">
                  <X className="h-4 w-4" />
                </GhostButton>
              </div>
            )}
          </div>
        </div>
      )}
      <input ref={input} type="file" accept="video/mp4,video/quicktime,video/webm" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  )
}

function MyClips({ clips, onChange }: { clips: TalentClip[]; onChange: () => void }) {
  const [confirm, setConfirm] = useState<string | null>(null)
  if (!clips.length) return <p className="text-sm text-muted-foreground">No clips yet. Players with 2–3 clips get noticed far more.</p>
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <AnimatePresence>
        {clips.map((c) => (
          <motion.div key={c.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="overflow-hidden rounded-2xl border">
            <video src={c.videoUrl} controls playsInline preload="metadata" className="aspect-video w-full bg-black" />
            <div className="flex items-center gap-2 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{c.title}</p>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  {c.skill} · <Eye className="h-3 w-3" /> {c.views}
                </p>
              </div>
              <button
                onClick={async () => {
                  if (confirm !== c.id) return setConfirm(c.id)
                  try {
                    await del(`/grassroots/me/clips/${c.id}`)
                    toast.success("Clip deleted")
                    onChange()
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Couldn't delete")
                  }
                }}
                className={cn("inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold", confirm === c.id ? "bg-red-500 text-white" : "text-muted-foreground hover:text-red-500")}
              >
                <Trash2 className="h-3.5 w-3.5" /> {confirm === c.id ? "Confirm" : ""}
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function MyTalentProfile() {
  const { data, error, loading, reload } = useApi<{ data: MyGrassroots }>("/grassroots/me")
  const g = data?.data
  const p = g?.profile

  return (
    <AppPage>
      <PageHeader
        eyebrow="Grassroots"
        title={p ? "Your talent profile" : "Showcase your talent"}
        subtitle={p ? "Keep your clips fresh: scouts check back for new ones." : "Create your profile, upload a few skill clips, and let scouts find you."}
        actions={
          p ? (
            <Link href={`/grassroots/talent/${p.userId}`}>
              <PrimaryButton className="h-12 rounded-2xl">
                <ExternalLink className="h-4 w-4" /> View public profile
              </PrimaryButton>
            </Link>
          ) : undefined
        }
      >
        {p && g && (
          <div className="mt-8 flex flex-wrap gap-3">
            {[
              { icon: Film, k: "Clips", v: p.clipCount },
              { icon: Eye, k: "Clip views", v: g.stats.views },
              { icon: Bookmark, k: "Shortlisted by", v: g.stats.shortlistedBy },
              { icon: UserRound, k: "Pending requests", v: g.stats.pendingRequests },
            ].map((s) => (
              <div key={s.k} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <s.icon className="h-5 w-5 text-lime" />
                <div>
                  <p className="font-display text-xl font-extrabold">{s.v}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">{s.k}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </PageHeader>
      <main className="relative z-10 mx-auto -mt-10 w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 md:px-6">
        {error && <Panel>{error.message}</Panel>}
        {loading && !g && <div className="h-96 animate-pulse rounded-3xl bg-card" />}
        {g && (
          <>
            {p && g.requests.length > 0 && (
              <Panel title="Contact requests">
                <ContactRequests requests={g.requests} onChange={reload} />
              </Panel>
            )}
            <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
              <Panel title={p ? "Profile details" : "1 · Your profile"}>
                <ProfileForm key={p?.updatedAt ?? "new"} initial={p ?? null} onSaved={reload} minAge={g.minAge} />
              </Panel>
              <div className="space-y-6">
                <Panel title={p ? "Upload a clip" : "2 · Upload clips"} className={cn(!p && "pointer-events-none opacity-50")}>
                  <ClipUploader onDone={reload} />
                  {!p && <p className="mt-3 text-xs text-muted-foreground">Create your profile first.</p>}
                </Panel>
                {p && (
                  <Panel title={`Your clips · ${p.clips.length}/12`}>
                    <MyClips clips={p.clips} onChange={reload} />
                  </Panel>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </AppPage>
  )
}

export default function MyTalentProfilePage() {
  return (
    <RequireAuth>
      <MyTalentProfile />
    </RequireAuth>
  )
}
