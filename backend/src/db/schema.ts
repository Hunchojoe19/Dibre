import { sql } from "drizzle-orm"
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core"

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
}

// ---------------------------------------------------------------------------
// Better Auth tables (email/password + Google)
// ---------------------------------------------------------------------------

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"), // user | organizer | admin
  ...timestamps,
})

export const session = sqliteTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index("session_user_idx").on(t.userId)],
)

export const account = sqliteTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp_ms" }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp_ms" }),
    scope: text("scope"),
    password: text("password"),
    ...timestamps,
  },
  (t) => [index("account_user_idx").on(t.userId)],
)

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  ...timestamps,
})

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------

export const TEAM_ROLES = ["captain", "manager", "player"] as const
export type TeamRole = (typeof TEAM_ROLES)[number]

export const team = sqliteTable(
  "team",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    shortName: text("short_name"),
    logoUrl: text("logo_url"),
    city: text("city"),
    primaryColor: text("primary_color"),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id),
    wins: integer("wins").notNull().default(0),
    draws: integer("draws").notNull().default(0),
    losses: integer("losses").notNull().default(0),
    goalsFor: integer("goals_for").notNull().default(0),
    goalsAgainst: integer("goals_against").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("team_name_unique").on(sql`lower(${t.name})`), index("team_owner_idx").on(t.ownerId)],
)

export const teamMember = sqliteTable(
  "team_member",
  {
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role", { enum: TEAM_ROLES }).notNull().default("player"),
    jerseyNumber: integer("jersey_number"),
    joinedAt: integer("joined_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [primaryKey({ columns: [t.teamId, t.userId] }), index("team_member_user_idx").on(t.userId)],
)

// Squad list. Players don't need a Dibre account (userId is optional).
export const POSITIONS = ["GK", "RB", "CB", "LB", "RWB", "LWB", "DM", "CM", "AM", "RM", "LM", "RW", "LW", "CF", "ST"] as const
export type Position = (typeof POSITIONS)[number]

export const player = sqliteTable(
  "player",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    position: text("position", { enum: POSITIONS }).notNull(),
    jerseyNumber: integer("jersey_number"),
    photoUrl: text("photo_url"),
    isCaptain: integer("is_captain", { mode: "boolean" }).notNull().default(false),
    isViceCaptain: integer("is_vice_captain", { mode: "boolean" }).notNull().default(false),
    ...timestamps,
  },
  (t) => [index("player_team_idx").on(t.teamId)],
)

// ---------------------------------------------------------------------------
// Matches between two teams
// ---------------------------------------------------------------------------

export const MATCH_STATUSES = [
  "open", // posted by a team, waiting for any opponent to accept
  "pending", // challenge sent to a specific team (or a reschedule proposal) awaiting a reply
  "scheduled", // both teams agreed on time and venue
  "live",
  "completed",
  "disputed", // the two teams reported different scores
  "declined",
  "cancelled",
] as const
export type MatchStatus = (typeof MATCH_STATUSES)[number]

export const MATCH_FORMATS = ["5-a-side", "6-a-side", "7-a-side", "9-a-side", "11-a-side"] as const

export const match = sqliteTable(
  "match",
  {
    id: text("id").primaryKey(),
    homeTeamId: text("home_team_id")
      .notNull()
      .references(() => team.id),
    awayTeamId: text("away_team_id").references(() => team.id),
    status: text("status", { enum: MATCH_STATUSES }).notNull(),
    // The team that must respond next (accept / decline a challenge or reschedule).
    awaitingTeamId: text("awaiting_team_id").references(() => team.id),
    format: text("format", { enum: MATCH_FORMATS }).notNull().default("11-a-side"),
    kickoffAt: integer("kickoff_at", { mode: "timestamp_ms" }).notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(90),
    venue: text("venue").notNull(),
    notes: text("notes"),
    // Optional link to a tournament run in the Dibre web app
    tournamentId: text("tournament_id"),
    homeScore: integer("home_score"),
    awayScore: integer("away_score"),
    // Each side reports the score independently; agreement completes the match.
    homeReportHome: integer("home_report_home"),
    homeReportAway: integer("home_report_away"),
    awayReportHome: integer("away_report_home"),
    awayReportAway: integer("away_report_away"),
    createdBy: text("created_by")
      .notNull()
      .references(() => user.id),
    startedAt: integer("started_at", { mode: "timestamp_ms" }),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    ...timestamps,
  },
  (t) => [
    index("match_home_idx").on(t.homeTeamId),
    index("match_away_idx").on(t.awayTeamId),
    index("match_status_kickoff_idx").on(t.status, t.kickoffAt),
  ],
)

// Timeline of everything that happened to a match (audit + activity feed)
export const matchEvent = sqliteTable(
  "match_event",
  {
    id: text("id").primaryKey(),
    matchId: text("match_id")
      .notNull()
      .references(() => match.id, { onDelete: "cascade" }),
    type: text("type").notNull(), // created | accepted | declined | rescheduled | cancelled | started | score_reported | completed | disputed
    teamId: text("team_id"),
    userId: text("user_id").references(() => user.id),
    data: text("data", { mode: "json" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [index("match_event_match_idx").on(t.matchId)],
)

// ---------------------------------------------------------------------------
// Tournaments (leagues & cups). Matches link back via match.tournament_id.
// ---------------------------------------------------------------------------

export const TOURNAMENT_TYPES = ["league", "knockout"] as const
export const TOURNAMENT_STATUSES = ["registration", "upcoming", "active", "completed", "cancelled"] as const

export const tournament = sqliteTable(
  "tournament",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    type: text("type", { enum: TOURNAMENT_TYPES }).notNull().default("league"),
    matchFormat: text("match_format", { enum: MATCH_FORMATS }).notNull().default("11-a-side"),
    status: text("status", { enum: TOURNAMENT_STATUSES }).notNull().default("registration"),
    location: text("location"),
    description: text("description"),
    prize: text("prize"),
    maxTeams: integer("max_teams").notNull().default(8),
    startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
    endDate: integer("end_date", { mode: "timestamp_ms" }),
    accentColor: text("accent_color"),
    organizerId: text("organizer_id")
      .notNull()
      .references(() => user.id),
    ...timestamps,
  },
  (t) => [index("tournament_status_idx").on(t.status, t.startDate)],
)

export const ENTRY_STATUSES = ["pending", "approved", "rejected"] as const

export const tournamentTeam = sqliteTable(
  "tournament_team",
  {
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournament.id, { onDelete: "cascade" }),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    // Teams the organiser adds are approved straight away; captains apply and wait for approval.
    status: text("status", { enum: ENTRY_STATUSES }).notNull().default("approved"),
    message: text("message"),
    appliedBy: text("applied_by").references(() => user.id),
    joinedAt: integer("joined_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  },
  (t) => [primaryKey({ columns: [t.tournamentId, t.teamId] }), index("tournament_team_team_idx").on(t.teamId)],
)
