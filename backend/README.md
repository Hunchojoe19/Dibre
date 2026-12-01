# Dibre API

Backend for Dibre: accounts (email + Google), teams, and matches between two teams.
Runs on **Cloudflare Workers** with **Hono**, **Better Auth** and a **D1** (SQLite) database via **Drizzle**.

## Run locally

```bash
cd backend
npm install
cp .dev.vars.example .dev.vars        # fill in BETTER_AUTH_SECRET (+ Google keys)
npm run db:migrate:local             # creates the local D1 database
npm run dev                          # http://localhost:8787
```

Then run the web app from the repo root (`npm run dev`, port 3000). It talks to the API via
`NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8787`).

## Google sign-in setup

1. In Google Cloud Console create a **new project** for Dibre (e.g. `dibre-prod`) and link it to the
   existing billing account. Keeping Dibre separate from sportsdey gives it its own consent screen
   (Dibre name + logo) and its own users.
2. *APIs & Services → OAuth consent screen*: app name **Dibre**, upload `public/brand/dibre-icon.svg`
   (as PNG), add your domain.
3. *Credentials → Create OAuth client ID → Web application*:
   - Authorised JavaScript origins: `http://localhost:3000`, `https://dibre.app`
   - Authorised redirect URIs: `http://localhost:8787/auth/callback/google`,
     `https://api.dibre.app/auth/callback/google`
4. Put the client ID/secret in `.dev.vars` locally, and for deployed envs:
   `npx wrangler secret put GOOGLE_CLIENT_ID --env production` (same for `GOOGLE_CLIENT_SECRET`,
   `BETTER_AUTH_SECRET`).

> `dibre.app` / `api.dibre.app` in `wrangler.jsonc` are placeholders — swap in the real domains.
> The web app and API should share a parent domain (e.g. `dibre.app` + `api.dibre.app`) so the
> session cookie (`COOKIE_DOMAIN`) works for both.

## Deploy

```bash
npx wrangler d1 create dibre-db            # paste the id into wrangler.jsonc (production)
npm run db:migrate:prod
npm run deploy
```

Schema changes: edit `src/db/schema.ts`, then `npm run db:generate` and apply the migration.

## API

Auth (Better Auth, under `/auth`): `POST /auth/sign-up/email`, `POST /auth/sign-in/email`,
`POST /auth/sign-in/social` `{ provider: "google", callbackURL }`, `GET /auth/get-session`,
`POST /auth/sign-out`. Sessions use a cookie; native/mobile clients can send `Authorization: Bearer <token>`.

| Method | Path | Who | What |
|---|---|---|---|
| GET | `/me` | signed in | Current user |
| GET | `/teams?q=&page=` | anyone | Search teams |
| GET | `/teams/mine` | signed in | My teams + my role |
| GET | `/teams/:id` | anyone | Team + members |
| POST | `/teams` | signed in | Create team (you become captain) |
| PATCH | `/teams/:id` | captain/manager | Edit team |
| POST | `/teams/:id/members` | captain/manager | Add member by email |
| DELETE | `/teams/:id/members/:userId` | captain/manager or self | Remove / leave |
| GET | `/matches?teamId=&status=&mine=true&from=&to=` | anyone | List matches |
| GET | `/matches/open` | anyone | Open matches looking for an opponent |
| GET | `/matches/:id` | anyone | Match + event timeline |
| POST | `/matches` | home captain/manager | Challenge a team (`awayTeamId`) or post an open match (no `awayTeamId`) |
| POST | `/matches/:id/accept` | awaiting team (or any team for open matches, with `teamId`) | Accept |
| POST | `/matches/:id/decline` | awaiting team | Decline |
| POST | `/matches/:id/reschedule` | either team | Propose new `kickoffAt`/`venue` — other team must accept |
| POST | `/matches/:id/cancel` | either team | Cancel |
| POST | `/matches/:id/start` | either team | Kick off (from 1h before kick-off) |
| POST | `/matches/:id/result` | either team | Report `{homeScore, awayScore}` |

### Match lifecycle

```
open ──accept(teamId)──▶ scheduled
pending ──accept──▶ scheduled ──start──▶ live ──both teams report same score──▶ completed
   │                   │                       └─ reports differ ─▶ disputed ─(re-report)─▶ completed
   ├─decline─▶ declined
   └─reschedule (either side) ─▶ pending (other team must accept)
open / pending / scheduled ──cancel──▶ cancelled
```

Completing a match updates both teams' wins/draws/losses and goals. Every step is logged in `match_event`.
