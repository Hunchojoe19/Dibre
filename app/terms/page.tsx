"use client"

import Link from "next/link"
import { LegalPage, type LegalSection } from "@/components/legal/legal-page"

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "About these terms",
    body: (
      <p>
        These terms apply when you use Dibre&apos;s website and services. By creating an account or using Dibre you agree to them and to our{" "}
        <Link href="/privacy">privacy policy</Link>. If you don&apos;t agree, please don&apos;t use Dibre.
      </p>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <ul>
        <li>You must be at least 13 to create an account. Grassroots talent profiles are for players aged 18 and over for now.</li>
        <li>Give accurate details and keep your sign-in secure. You&apos;re responsible for activity on your account.</li>
        <li>
          A <strong>partner account</strong> represents an organisation (club, academy, scout, agency or brand). Only create one if you&apos;re authorised to act
          for that organisation.
        </li>
        <li>One person, one personal account. Don&apos;t impersonate anyone.</li>
      </ul>
    ),
  },
  {
    id: "using-dibre",
    title: "Teams, matches and tournaments",
    body: (
      <ul>
        <li>Captains and managers are responsible for their team&apos;s details, squad list and the challenges they send or accept.</li>
        <li>Report scores honestly. Deliberately false results may be removed and accounts suspended.</li>
        <li>Tournament organisers set their own rules, prizes and schedules, and are responsible for running their events.</li>
        <li>Dibre helps you organise matches; we don&apos;t run venues or supervise games. Play safely and follow the rules of the venue.</li>
      </ul>
    ),
  },
  {
    id: "grassroots",
    title: "Grassroots talent marketplace",
    body: (
      <>
        <ul>
          <li>
            Dibre is a platform that helps players get seen and partners find talent. We are not an agent, club or employer, and we don&apos;t guarantee
            trials, contracts or any outcome.
          </li>
          <li>Players decide who can see their profile and whether to share their contact details.</li>
          <li>
            Partners must be genuine organisations, must use contact details only to discuss legitimate football opportunities, and must never ask players
            for money in return for trials, selection or representation through Dibre.
          </li>
          <li>We review partner accounts and may refuse, suspend or remove any partner at our discretion.</li>
        </ul>
        <p>
          If something feels wrong — a request for money, pressure, or anything inappropriate — stop contact and <Link href="/contact">tell us</Link>.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "Your content",
    body: (
      <>
        <p>
          You keep ownership of what you upload (logos, videos, text). You give Dibre a non-exclusive, worldwide, royalty-free licence to host, store, display
          and share it as needed to run Dibre — for example, showing your clips to the audience you chose. This licence ends when you delete the content or
          your account, except where others have already been shown it or where we must keep it by law.
        </p>
        <p>
          Only upload content you have the right to share, and make sure anyone clearly identifiable in your videos is happy to appear in them (with a parent
          or guardian&apos;s permission for anyone under 18).
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "What's not allowed",
    body: (
      <ul>
        <li>Harassment, threats, hate speech, or sexual content of any kind.</li>
        <li>Anything that exploits or endangers children.</li>
        <li>Impersonation, fake teams, fake results or misleading partner accounts.</li>
        <li>Spam, scams, or asking players for payment.</li>
        <li>Uploading content that infringes others&apos; rights.</li>
        <li>Scraping, overloading or trying to break into Dibre or other accounts.</li>
      </ul>
    ),
  },
  {
    id: "suspension",
    title: "Suspension and closing accounts",
    body: (
      <p>
        You can stop using Dibre at any time and ask us to close your account. We may remove content or suspend or close accounts that break these terms or
        put others at risk. Where it&apos;s fair and safe to do so, we&apos;ll tell you why.
      </p>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: (
      <p>
        We work hard to keep Dibre available and accurate, but it&apos;s provided &ldquo;as is&rdquo;. Fixtures, results, tables and profiles are entered by
        users, and we can&apos;t guarantee they&apos;re correct or that the service will always be uninterrupted.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our liability",
    body: (
      <p>
        To the extent the law allows, Dibre isn&apos;t liable for indirect or consequential losses, or for what users or partners do, say or arrange outside
        Dibre. Nothing in these terms limits liability that can&apos;t be limited by law.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: <p>These terms are governed by the laws of the Federal Republic of Nigeria, and disputes will be handled by the courts of Nigeria.</p>,
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms as Dibre grows. If changes are significant we&apos;ll let you know before they take effect. Continuing to use Dibre after that
        means you accept the updated terms.
      </p>
    ),
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms and conditions"
      intro="The rules for using Dibre: fair play on and off the pitch."
      updated="2 December 2026"
      sections={sections}
    />
  )
}
