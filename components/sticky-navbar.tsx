"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion"
import { Check, ChevronDown, LayoutDashboard, LogOut, Menu, Plus, Search, Shield, Video, X } from "lucide-react"
import { DibreLogo } from "@/components/brand/logo"
import { useAuthStore } from "@/lib/auth-store"
import { type ActiveAccount, useAccounts } from "@/lib/account"
import { PARTNER_TYPE_LABEL } from "@/lib/dibre-api"
import { cn } from "@/lib/utils"

type NavItem = { title: string; href: string; section?: string }

const landingItems: NavItem[] = [
  { title: "How it works", href: "/#how-it-works", section: "how-it-works" },
  { title: "Features", href: "/#features", section: "features" },
  { title: "Matches", href: "/matches" },
  { title: "Tournaments", href: "/tournaments" },
  { title: "Grassroots", href: "/grassroots" },
  { title: "FAQ", href: "/#faq", section: "faq" },
]

const partnerItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard" },
  { title: "Discover talent", href: "/grassroots/talent" },
  { title: "Matches", href: "/matches" },
  { title: "Tournaments", href: "/tournaments" },
]

const appItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard" },
  { title: "Matches", href: "/matches" },
  { title: "Tournaments", href: "/tournaments" },
  { title: "Teams", href: "/teams" },
  { title: "Grassroots", href: "/grassroots" },
]

/** Which landing-page section is currently in view. */
function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    if (!enabled) return
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
        else if (window.scrollY < window.innerHeight * 0.5) setActive(null)
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5] },
    )
    els.forEach((el) => io.observe(el))
    const onTop = () => window.scrollY < window.innerHeight * 0.5 && setActive(null)
    window.addEventListener("scroll", onTop, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener("scroll", onTop)
    }
  }, [ids.join(","), enabled]) // eslint-disable-line react-hooks/exhaustive-deps
  return active
}

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

function UserMenu() {
  const { user, logout } = useAuthStore()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const { partners, activePartner, switchTo } = useAccounts()
  if (!user) return null

  const go = (href: string) => {
    setOpen(false)
    router.push(href)
  }
  const switchAccount = (a: ActiveAccount) => {
    switchTo(a)
    go("/dashboard")
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
        aria-label="Account menu"
      >
        {activePartner ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500 text-xs font-extrabold text-white">{initialsOf(activePartner.name)}</span>
        ) : user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-xs font-extrabold text-pitch-night">{initialsOf(user.name)}</span>
        )}
        <span className="hidden max-w-[140px] flex-col items-start leading-tight lg:flex">
          <span className="max-w-[140px] truncate">{activePartner ? activePartner.name : user.name.split(" ")[0]}</span>
          {activePartner && <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Partner</span>}
        </span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-white/10 bg-pitch-night/95 p-1.5 text-sm text-white shadow-2xl backdrop-blur-xl"
          >
            <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">Your accounts</p>
            {/* personal */}
            <button
              onMouseDown={() => switchAccount({ kind: "personal" })}
              className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/10", !activePartner && "bg-white/[0.07]")}
            >
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-xs font-extrabold text-pitch-night">{initialsOf(user.name)}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{user.name}</span>
                <span className="block truncate text-xs text-white/50">Personal · {user.email}</span>
              </span>
              {!activePartner && <Check className="h-4 w-4 text-lime" />}
            </button>
            {/* partners */}
            {partners.map((p) => (
              <button
                key={p.id}
                onMouseDown={() => switchAccount({ kind: "partner", partnerId: p.id })}
                className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/10", activePartner?.id === p.id && "bg-white/[0.07]")}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500 text-xs font-extrabold">{initialsOf(p.name)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block truncate text-xs text-white/50">
                    Partner · {PARTNER_TYPE_LABEL[p.type]}
                    {p.status !== "verified" && <span className="text-amber-300"> · {p.status === "pending" ? "awaiting verification" : "not approved"}</span>}
                  </span>
                </span>
                {activePartner?.id === p.id && <Check className="h-4 w-4 text-lime" />}
              </button>
            ))}
            <button onMouseDown={() => go("/partners/new")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-white/70 hover:bg-white/10 hover:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-white/30">
                <Plus className="h-4 w-4" />
              </span>
              Add a partner account
            </button>

            <div className="my-1.5 h-px bg-white/10" />
            <button onMouseDown={() => go("/dashboard")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white/10">
              <LayoutDashboard className="h-4 w-4 text-lime" /> Dashboard
            </button>
            {activePartner ? (
              <button onMouseDown={() => go("/grassroots/talent")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white/10">
                <Search className="h-4 w-4 text-lime" /> Discover talent
              </button>
            ) : (
              <>
                <button onMouseDown={() => go("/grassroots/profile")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white/10">
                  <Video className="h-4 w-4 text-lime" /> My talent profile
                </button>
                <button onMouseDown={() => go("/teams?mine=1")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white/10">
                  <Shield className="h-4 w-4 text-lime" /> My teams
                </button>
              </>
            )}
            <button
              onMouseDown={async () => {
                switchTo({ kind: "personal" })
                await logout()
                router.push("/")
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-red-300 hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function StickyNavbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const authChecked = useAuthStore((s) => s.authChecked)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  const onLanding = pathname === "/"
  const authed = mounted && isAuthenticated
  // Until Firebase answers we don't know if a signed-out visitor is really signed out
  const known = mounted && (isAuthenticated || authChecked)
  const { isPartner } = useAccounts()
  const items = onLanding
    ? landingItems
    : authed
      ? isPartner
        ? partnerItems
        : appItems
      : appItems.filter((i) => i.href !== "/dashboard")
  const section = useActiveSection(
    landingItems.filter((i) => i.section).map((i) => i.section!),
    onLanding,
  )

  const isActive = (item: NavItem) => {
    if (item.section) return onLanding && section === item.section
    return pathname === item.href || pathname.startsWith(`${item.href}/`)
  }

  useEffect(() => {
    setMounted(true)
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <motion.div
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn(
          "relative mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl px-4 transition-all duration-500 md:px-6",
          scrolled || !onLanding ? "border border-white/10 bg-pitch-night/80 shadow-2xl shadow-black/20 backdrop-blur-xl" : "border border-transparent",
        )}
      >
        <Link href={authed ? "/dashboard" : "/"} aria-label="Dibre home" className="transition-transform duration-300 hover:scale-[1.03]">
          <DibreLogo animated textClassName="text-white" markClassName="text-white" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {items.map((item) => {
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active ? "text-white" : "text-white/65 hover:text-white",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-white/[0.12] ring-1 ring-white/15"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                ) : (
                  <span className="absolute inset-0 scale-75 rounded-full bg-white/5 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100" />
                )}
                <span className="relative">{item.title}</span>
                {active && (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_8px_2px_rgba(198,244,50,0.6)]"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {authed ? (
            <UserMenu />
          ) : !known ? (
            <span className="h-10 w-44 animate-pulse rounded-full bg-white/10" aria-hidden />
          ) : (
            <>
              <Link
                href="/login"
                aria-current={pathname === "/login" ? "page" : undefined}
                className="rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="group relative overflow-hidden rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-pitch-night transition-transform duration-300 hover:scale-105"
              >
                <span className="absolute inset-0 -translate-x-full bg-white/50 transition-transform duration-500 group-hover:translate-x-full" />
                <span className="relative">Get started</span>
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl text-white md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {onLanding && scrolled && (
          <motion.span className="absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-lime to-turf-400" style={{ scaleX: progress }} />
        )}
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/10 bg-pitch-night/95 p-4 backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col">
              {items.map((item, i) => {
                const active = isActive(item)
                return (
                  <motion.div key={item.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-3",
                        active ? "bg-white/10 font-semibold text-white" : "text-white/75 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      {item.title}
                      {active && <span className="h-2 w-2 rounded-full bg-lime" />}
                    </Link>
                  </motion.div>
                )
              })}
            </nav>
            {authed ? (
              <div className="mt-3 border-t border-white/10 pt-3">
                <UserMenu />
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href="/login" className="rounded-xl border border-white/15 py-3 text-center text-sm font-semibold text-white">
                  Log in
                </Link>
                <Link href="/signup" className="rounded-xl bg-lime py-3 text-center text-sm font-bold text-pitch-night">
                  Get started
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
