"use client"

import Link from "next/link"
import { LegalPage, type LegalSection } from "@/components/legal/legal-page"

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          Dibre (&ldquo;Dibre&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) runs the Dibre website and services for organising grassroots football — teams,
          matches, tournaments — and the Grassroots talent marketplace. This policy explains what personal data we collect, why, and the choices you have.
        </p>
        <p>
          You can reach us about anything in this policy through our <Link href="/contact">contact page</Link> (choose &ldquo;Privacy&rdquo;).
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "Information we collect",
    body: (
      <>
        <ul>
          <li>
            <strong>Account details</strong> — your name, email address and, if you sign in with Google, your profile photo. Sign-in is handled by Google
            Firebase Authentication; we never see or store your Google password.
          </li>
          <li>
            <strong>Football activity</strong> — teams you create or join, players and positions you add, match challenges, fixtures, scores, tournaments and
            results.
          </li>
          <li>
            <strong>Grassroots talent profile</strong> (if you create one) — display name, date of birth, positions, strong foot, height, area, bio, strengths
            and the skill videos you upload.
          </li>
          <li>
            <strong>Partner accounts</strong> (if you create one) — organisation name, type, city, website and description, plus your shortlists, notes and
            contact requests.
          </li>
          <li>
            <strong>Uploads</strong> — team logos and video clips.
          </li>
          <li>
            <strong>Messages</strong> you send us through the contact page.
          </li>
          <li>
            <strong>Technical data</strong> — basic logs (such as IP address, browser type and times of requests) kept by our hosting providers for security and
            reliability.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use it",
    body: (
      <ul>
        <li>To create and secure your account and keep you signed in.</li>
        <li>To run the features you use: teams, challenges, fixtures, results, tables, tournaments and Grassroots.</li>
        <li>To show your talent profile and clips to the audience you choose, and to pass on contact requests from partners.</li>
        <li>To verify partner organisations before they can contact players.</li>
        <li>To answer your messages and support requests.</li>
        <li>To keep Dibre safe — preventing abuse, fraud and spam — and to fix problems.</li>
        <li>To meet our legal obligations.</li>
      </ul>
    ),
  },
  {
    id: "legal-bases",
    title: "Why we're allowed to use it",
    body: (
      <>
        <p>We only process personal data where the law allows us to, including under Nigeria&apos;s Data Protection Act 2023:</p>
        <ul>
          <li>
            <strong>To provide the service</strong> you signed up for (for example, saving your team and match results).
          </li>
          <li>
            <strong>Your consent</strong> — for example, publishing your talent profile and sharing your email with a partner when you accept their request. You
            can withdraw consent at any time.
          </li>
          <li>
            <strong>Legitimate interests</strong> — keeping Dibre secure and improving it, in ways that don&apos;t override your rights.
          </li>
          <li>
            <strong>Legal obligations</strong> where they apply.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who can see your information",
    body: (
      <>
        <ul>
          <li>
            <strong>Other Dibre users</strong> can see teams, squads (player names, positions and shirt numbers), fixtures, results and tournaments.
          </li>
          <li>
            <strong>Your talent profile</strong> is shown to everyone, to partners only, or to no one — you choose. Your date of birth is never shown; only your
            age is.
          </li>
          <li>
            <strong>Partners</strong> never see your email address unless you accept their contact request.
          </li>
          <li>
            <strong>Service providers</strong> who host and run Dibre for us: Google (Firebase Authentication), Cloudflare (our API, database and file storage)
            and Vercel (website hosting). They process data on our instructions.
          </li>
          <li>
            <strong>Authorities</strong>, where we are legally required to, or to protect people&apos;s safety.
          </li>
        </ul>
        <p>We do not sell your personal data.</p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>
        Our providers may store or process data outside Nigeria. Where they do, we rely on their contractual and security safeguards so your data stays
        protected to the standard required by law.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <ul>
        <li>Account and football data: for as long as your account is open.</li>
        <li>Videos and logos: until you delete them or close your account.</li>
        <li>Contact messages: up to 2 years, unless needed longer to resolve an issue.</li>
        <li>
          Match results that involve other teams may be kept in anonymised form after you leave, so other teams&apos; records and league tables stay correct.
        </li>
      </ul>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>You can ask us to:</p>
        <ul>
          <li>give you a copy of your personal data;</li>
          <li>correct anything that&apos;s wrong;</li>
          <li>delete your data or close your account;</li>
          <li>stop or limit certain uses, or withdraw consent you&apos;ve given;</li>
          <li>move your data to another service where that&apos;s possible.</li>
        </ul>
        <p>
          Much of this you can do yourself — edit or hide your talent profile, delete clips, remove players. For anything else,{" "}
          <Link href="/contact">contact us</Link>. If you&apos;re unhappy with how we handle your data, you can complain to the Nigeria Data Protection
          Commission.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children and young players",
    body: (
      <>
        <p>
          You must be at least 13 to create a Dibre account. Grassroots talent profiles are currently open only to players aged 18 and over. We plan to open
          Grassroots to younger players with a parent or guardian&apos;s approval, and will update this policy before we do.
        </p>
        <p>
          Captains can list squad members by name and position. Please only add players who are happy to be listed, and get a parent or guardian&apos;s
          permission for anyone under 18.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        We use encrypted connections (HTTPS), Google-managed sign-in, access controls and checks on uploaded files. No system is perfectly secure, so please
        use a strong password and tell us straight away if you think your account has been misused.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <p>
        We use your browser&apos;s storage to keep you signed in, remember which account (personal or partner) you&apos;re using, and remember small
        preferences. We don&apos;t use advertising cookies.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>If we make important changes we&apos;ll tell you on the site or by email before they take effect. The date at the top shows the latest version.</p>,
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy policy"
      intro="What we collect, why, who sees it — and how you stay in control."
      updated="2 December 2026"
      sections={sections}
    />
  )
}
