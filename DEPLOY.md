# Deploying Dibre

| Part | Where | URL (placeholders — swap in your own) |
|---|---|---|
| Website (Next.js, repo root) | **Vercel** | `https://dibre.app` (or `your-app.vercel.app`) |
| API (`backend/`, Hono) | **Cloudflare Workers** + D1 database + R2 file storage | `https://api.dibre.app` (or `dibre-api.<you>.workers.dev`) |
| Sign-in (Google + email) | **Firebase Authentication** (free Spark plan) | — |

Sign-in happens in the browser with Firebase. Every API request carries the user's Firebase ID token
(`Authorization: Bearer …`), which the API verifies against your Firebase project. There are no
cookies to share, so **the website and API can live on different domains** — `*.vercel.app` +
`*.workers.dev` works fine.

---

## 1. Firebase (sign-in)

1. [console.firebase.google.com](https://console.firebase.google.com) → **Add project** → `dibre`
   (Google Analytics is optional). You can attach it to the same Google Cloud billing account as
   sportsdey, but the free Spark plan is enough for Authentication.
2. **Build → Authentication → Get started → Sign-in method**: enable **Google** (pick a support email)
   and **Email/Password** — and inside Email/Password also switch on **Email link (passwordless sign-in)**.
3. **Authentication → Settings → Authorised domains**: add `localhost` (projects created after April 2025
   don't include it by default), your Vercel domain (e.g. `dibre.vercel.app`) and your own domain
   (`dibre.app`) when you have it. Google sign-in and email links only work on domains listed here.
4. **Project settings (⚙) → General → Your apps → Web app (`</>`)** → register "Dibre web". Copy the
   `firebaseConfig` values — `apiKey`, `authDomain`, `projectId`, `appId`. They are public by design.
5. (Optional) **Authentication → Templates**: set the app name to *Dibre* for password-reset and
   sign-in-link emails.
   **Project settings → General → Public-facing name**: *Dibre* (shown on the Google account chooser).

### Local development

Website — create `.env.local` in the repo root:

```
NEXT_PUBLIC_API_URL=http://localhost:8787
NEXT_PUBLIC_FIREBASE_API_KEY=…
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_APP_ID=…
```

API — `backend/.dev.vars`:

```
FIREBASE_PROJECT_ID=your-project
```

Restart both dev servers after changing these.

**Demo accounts:** `npm run setup` (in `backend/`) seeds teams owned by `demo@dibre.local` and
`rival@dibre.local`. To sign in as them, add both in Firebase (**Authentication → Users → Add user**,
password `password123`). The first sign-in links each to its demo teams.

**Offline alternative — Firebase Auth emulator:** run
`npx firebase-tools emulators:start --only auth --project demo-dibre`, then use
`NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-dibre` + `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`
(website) and `FIREBASE_PROJECT_ID=demo-dibre` + `FIREBASE_AUTH_EMULATOR=1` (API, local only).

---

## 2. API → Cloudflare

From `backend/`:

```bash
npm install
npx wrangler login

npx wrangler d1 create dibre-db             # paste the database_id into wrangler.jsonc → env.production
npx wrangler r2 bucket create dibre-media   # team logos
```

In `wrangler.jsonc` → `env.production.vars`:
- `FIREBASE_PROJECT_ID` → your Firebase project ID
- `FRONTEND_URL` / `CORS_ORIGIN` → your website URL(s), e.g.
  `"CORS_ORIGIN": "https://dibre.vercel.app,https://dibre.app,https://dibre-*-hunchojoe19.vercel.app"`
  (the `*` entry lets Vercel preview deployments call the API)

Then:

```bash
npm run db:migrate:prod     # create the tables
npm run deploy              # prints https://dibre-api.<your-subdomain>.workers.dev
```

Check: `https://…workers.dev/health` → `{"ok":true}`.

**Custom domain (optional):** once your domain is on Cloudflare, uncomment the production `"routes"`
line in `wrangler.jsonc` (`api.yourdomain`) and deploy again.

**Demo data on the live site (optional):** `npm run db:seed:prod`, then add the two demo users in
Firebase as above. Remove the demo data before real users arrive.

**Auto-deploy (optional):** `.github/workflows/deploy-api.yml` migrates and deploys whenever `backend/`
changes on `main`. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub repository secrets.

Staging works the same with `--env staging` (`dibre-staging-db`, `dibre-media-staging`, `npm run deploy:staging`).

---

## 3. Website → Vercel

1. vercel.com → **Add New → Project** → import `Hunchojoe19/Dibre`. Framework: **Next.js**; root directory `./`.
2. **Settings → Environment Variables** (Production and Preview):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | your API URL from step 2 |
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | from Firebase |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `your-project.firebaseapp.com` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `your-project` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | from Firebase |

3. **Redeploy** (env vars are baked in at build time).
4. Add the Vercel domain to Firebase **Authorised domains** (step 1.3) — otherwise Google sign-in shows
   "This website's domain isn't authorised".

---

## Checklist

- [ ] `https://<api>/health` returns ok
- [ ] Vercel has all five `NEXT_PUBLIC_*` variables and was redeployed after adding them
- [ ] Firebase: Google + Email/Password enabled; Vercel/own domain in Authorised domains
- [ ] API `FIREBASE_PROJECT_ID` matches the website's `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- [ ] API `CORS_ORIGIN` includes the website URL
- [ ] Sign up with email, sign in with Google, create a team + upload a logo
