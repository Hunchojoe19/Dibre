# Dibre API

Backend for Dibre: accounts (email + Google), teams, and matches between two teams.
Runs on **Cloudflare Workers** with **Hono** and a **D1** (SQLite) database via **Drizzle**. Sign-in is **Firebase Authentication**: the web app sends the Firebase ID token as `Authorization: Bearer …` and the API verifies it (see `src/lib/firebase.ts`).

## Run locally (two terminals)

```bash
# Terminal 1 — API
cd backend
npm install
cp .dev.vars.example .dev.vars        # only if .dev.vars doesn't exist yet
npm run setup                        # creates the local database + demo teams, players & matches
npm run dev                          # http://localhost:8787  (check http://localhost:8787/health)

# Terminal 2 — web app (repo root)
npm run dev                          # http://localhost:3000
```

The web app calls the API on port 8787 of whatever host you opened it on (override with
`NEXT_PUBLIC_API_URL`). In development the API accepts the web app on any localhost port.
Re-run `npm run setup` any time to reset the demo data. `.dev.vars` needs `FIREBASE_PROJECT_ID`
(your Firebase project) — see `../DEPLOY.md` for the Firebase setup and the optional Auth emulator.

## Deploy

```bash
npx wrangler r2 bucket create dibre-media  # team logo storage (dibre-media-staging for staging)
npx wrangler d1 create dibre-db            # paste the id into wrangler.jsonc (production)
npm run db:migrate:prod
npm run deploy
```

Schema changes: edit `src/db/schema.ts`, then `npm run db:generate` and apply the migration.

## API

Auth: sign-in happens in the browser with Firebase. Send `Authorization: Bearer <Firebase ID token>`
on every request; the first authenticated call creates the Dibre user (or links a seeded user with the
same email when Firebase has verified it).

| Method | Path | Who | What |
|---|---|---|---|
| GET | `/me` | signed in | Current Dibre user |
| PATCH | `/me` | signed in | Update `{ name }` |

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
| POST | `/teams/:id/logo` | captain/manager | Upload logo (multipart `file`: PNG/JPG/WEBP/GIF, max 2 MB) |
| DELETE | `/teams/:id/logo` | captain/manager | Remove logo (back to the generated badge) |
| GET | `/media/*` | anyone | Serves uploaded files (stored in the R2 bucket `MEDIA`) |
| GET | `/teams/:id/players` | anyone | Squad with positions |
| POST | `/teams/:id/players` | captain/manager | Add player `{name, position, jerseyNumber?, isCaptain?}` |
| PATCH/DELETE | `/teams/:id/players/:playerId` | captain/manager | Edit / remove player |
| GET | `/matches?teamId=&status=&mine=true&from=&to=` | anyone | List matches |
| GET | `/matches/open` | anyone | Open matches looking for an opponent |
| GET | `/matches/:id` | anyone | Match + timeline + both squads (`lineups.home/away`) |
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
