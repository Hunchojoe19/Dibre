# Deploying Dibre

| Part | Where | URL (placeholders — swap in your domain) |
|---|---|---|
| Website (Next.js, repo root) | **Vercel** | `https://dibre.app` |
| API (`backend/`, Hono + Better Auth) | **Cloudflare Workers** + D1 database + R2 file storage | `https://api.dibre.app` |

> **Use one parent domain for both** (`dibre.app` + `api.dibre.app`). Google sign-in and the
> session cookie only work when the website and API are on the same site. On `*.vercel.app`
> preview URLs, email sign-in works but Google sign-in won't.
>
> Every place the placeholder appears: `backend/wrangler.jsonc` (staging + production `vars`,
> `COOKIE_DOMAIN`, `routes`), the Vercel env var below, and the Google OAuth client.

---

## 1. API → Cloudflare (same account as sportsdey is fine)

Run these from `backend/` on your machine:

```bash
npm install
npx wrangler login                               # opens the browser

npx wrangler d1 create dibre-db                  # copy the database_id it prints…
#   …into wrangler.jsonc → env.production.d1_databases[0].database_id
npx wrangler r2 bucket create dibre-media        # team logos

# Secrets (never put these in wrangler.jsonc)
npx wrangler secret put BETTER_AUTH_SECRET   --env production   # paste: openssl rand -base64 32
npx wrangler secret put GOOGLE_CLIENT_ID     --env production   # from step 3
npx wrangler secret put GOOGLE_CLIENT_SECRET --env production

npm run db:migrate:prod                          # create the tables
npm run deploy                                   # → https://dibre-api.<your-subdomain>.workers.dev
```

Check it: open `https://…workers.dev/health` → `{"ok":true}`.

**Custom domain:** add your domain to Cloudflare (Websites → Add a site), then in
`wrangler.jsonc` uncomment the production `"routes"` line (`api.yourdomain`) and run `npm run deploy` again.

> No domain yet? Set production `BETTER_AUTH_URL` to the `workers.dev` URL and `COOKIE_DOMAIN` to `""`
> (remove it) until you have one. Email sign-in will work; Google needs the real domain.

**Auto-deploy (optional):** `.github/workflows/deploy-api.yml` runs migrations and deploys whenever
`backend/` changes on `main`. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub
repository secrets (Cloudflare → My Profile → API Tokens → "Edit Cloudflare Workers" template, plus
D1 and R2 edit permissions).

Staging works the same with `--env staging` (`dibre-staging-db`, `dibre-media-staging`, `npm run deploy:staging`).

**Demo accounts on the live site (optional):** `demo@dibre.local` / `rival@dibre.local` only exist
in your local database. To try them on the deployed site, load the demo data into the live database:

```bash
npm run db:seed:prod      # or db:seed:staging — adds demo teams, players, matches, tournaments + the two logins
```

The demo data is for testing: remove it before real users arrive (re-running the seed resets it; the
login password is `password123`, so don't leave these accounts on a public production site).

---

## 2. Website → Vercel

1. vercel.com → **Add New → Project** → import `Hunchojoe19/Dibre`.
2. Framework: **Next.js** (auto-detected). Root directory: **`./`** (leave the default — `backend/` is ignored by the build).
3. **Environment variables** (Production + Preview):
   - `NEXT_PUBLIC_API_URL` = `https://api.dibre.app` (or the `workers.dev` URL for now)
4. Deploy. Then **Settings → Domains** → add `dibre.app` (and `www.dibre.app`).
   If the domain's DNS is on Cloudflare, add the records Vercel shows you there and set them to
   **DNS only** (grey cloud), not proxied.

Every push to `main` redeploys the website; pull requests get preview URLs.

**Preview URLs talking to the API:** add a wildcard to production `CORS_ORIGIN` in `wrangler.jsonc`,
e.g. `"https://dibre.app,https://www.dibre.app,https://dibre-*-hunchojoe19.vercel.app"`, and redeploy the API.

---

## 3. Google sign-in

Use the **same Google Cloud billing account as sportsdey, but a new project** — Dibre gets its own
consent screen (name + logo) and its own users.

1. console.cloud.google.com → project picker → **New project** → `dibre`.
   (Billing → link the existing billing account if prompted. Google sign-in itself is free.)
2. **APIs & Services → OAuth consent screen** (Google Auth Platform → Branding):
   app name **Dibre**, support email, logo (`public/brand/` — export `dibre-icon.svg` to a 120×120 PNG),
   authorised domain `dibre.app`. Audience: **External**. While it's in *Testing*, only the test users
   you add can sign in — click **Publish app** when you're ready for everyone.
3. **Credentials → Create credentials → OAuth client ID → Web application**:

   | | Local | Production |
   |---|---|---|
   | Authorised JavaScript origins | `http://localhost:3000` | `https://dibre.app` |
   | Authorised redirect URIs | `http://localhost:8787/auth/callback/google` | `https://api.dibre.app/auth/callback/google` |

4. Copy the **Client ID** and **Client secret**:
   - Local: put them in `backend/.dev.vars`, then restart `npm run dev` in `backend/`:
     ```
     GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
     GOOGLE_CLIENT_SECRET=GOCSPX-xxxx
     ```
   - Production: `npx wrangler secret put GOOGLE_CLIENT_ID --env production` (and the secret).

The redirect URI must match **exactly** (scheme, host, port, path) or Google shows `redirect_uri_mismatch`.

---

## Checklist

- [ ] `https://api…/health` returns ok
- [ ] Vercel `NEXT_PUBLIC_API_URL` points at the API
- [ ] Email sign-up works on the live site
- [ ] Google OAuth client has the production origin + redirect URI, and the consent screen is published
- [ ] Creating a team + uploading a logo works (R2 bucket exists)
