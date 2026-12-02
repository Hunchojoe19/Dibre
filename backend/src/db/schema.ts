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
// Users. Sign-in is handled by Firebase Authentication; a row is created the
// first time a Firebase user calls the API (see src/lib/firebase.ts).
// ---------------------------------------------------------------------------

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  firebaseUid: text("firebase_uid").unique(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"), // user | organizer | admin
  lastSeenAt: integer("last_seen_at", { mode: "timestamp_ms" }),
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

// ---------------------------------------------------------------------------
// Grassroots: talent marketplace (players showcase skills, partners scout)
// ---------------------------------------------------------------------------

export const TALENT_VISIBILITY = ["public", "partners", "hidden"] as const
export const STRONG_FOOT = ["left", "right", "both"] as const
export const SKILL_TAGS = [
  "Dribbling",
  "Finishing",
  "Passing",
  "Shot-stopping",
  "Crossing",
  "Pace",
  "Tackling",
  "Heading",
  "Free kicks",
  "First touch",
  "Vision",
  "1v1 defending",
] as const

/** A player's talent profile (one per user). */
export const talentProfile = sqliteTable(
  "talent_profile",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    position: text("position", { enum: POSITIONS }).notNull(),
    secondaryPosition: text("secondary_position", { enum: POSITIONS }),
    strongFoot: text("strong_foot", { enum: STRONG_FOOT }).notNull().default("right"),
    heightCm: integer("height_cm"),
    dateOfBirth: text("date_of_birth").notNull(), // YYYY-MM-DD
    city: text("city"),
    bio: text("bio"),
    skills: text("skills", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
    visibility: text("visibility", { enum: TALENT_VISIBILITY }).notNull().default("public"),
    ...timestamps,
  },
  (t) => [index("talent_position_idx").on(t.position), index("talent_city_idx").on(t.city)],
)

/** Skill video clips uploaded by a player (stored in R2). */
export const talentClip = sqliteTable(
  "talent_clip",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => talentProfile.userId, { onDelete: "cascade" }),
    title: text("title").notNull(),
    skill: text("skill").notNull(),
    videoUrl: text("video_url").notNull(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    views: integer("views").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [index("talent_clip_user_idx").on(t.userId)],
)

export const PARTNER_TYPES = ["club", "academy", "scout", "agency", "brand"] as const
export const PARTNER_STATUSES = ["pending", "verified", "rejected"] as const

/** A partner account (club, academy, scout, agency, brand) owned by a Dibre user. */
export const partner = sqliteTable(
  "partner",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: text("type", { enum: PARTNER_TYPES }).notNull(),
    city: text("city"),
    website: text("website"),
    about: text("about"),
    status: text("status", { enum: PARTNER_STATUSES }).notNull().default("pending"),
    verifiedAt: integer("verified_at", { mode: "timestamp_ms" }),
    ...timestamps,
  },
  (t) => [index("partner_owner_idx").on(t.ownerId)],
)

export const shortlist = sqliteTable(
  "shortlist",
  {
    partnerId: text("partner_id")
      .notNull()
      .references(() => partner.id, { onDelete: "cascade" }),
    talentUserId: text("talent_user_id")
      .notNull()
      .references(() => talentProfile.userId, { onDelete: "cascade" }),
    note: text("note"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [primaryKey({ columns: [t.partnerId, t.talentUserId] }), index("shortlist_talent_idx").on(t.talentUserId)],
)

export const CONTACT_STATUSES = ["pending", "accepted", "declined"] as const

/** A partner asking to get in touch with a player. The player decides. */
export const contactRequest = sqliteTable(
  "contact_request",
  {
    id: text("id").primaryKey(),
    partnerId: text("partner_id")
      .notNull()
      .references(() => partner.id, { onDelete: "cascade" }),
    talentUserId: text("talent_user_id")
      .notNull()
      .references(() => talentProfile.userId, { onDelete: "cascade" }),
    message: text("message").notNull(),
    status: text("status", { enum: CONTACT_STATUSES }).notNull().default("pending"),
    respondedAt: integer("responded_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [index("contact_talent_idx").on(t.talentUserId), index("contact_partner_idx").on(t.partnerId)],
)

// ---------------------------------------------------------------------------
// Messages sent from the Contact page
// ---------------------------------------------------------------------------

export const CONTACT_TOPICS = ["general", "support", "partnership", "grassroots", "privacy", "press"] as const

export const contactMessage = sqliteTable(
  "contact_message",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    topic: text("topic", { enum: CONTACT_TOPICS }).notNull().default("general"),
    message: text("message").notNull(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    status: text("status").notNull().default("new"), // new | read | replied
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [index("contact_message_created_idx").on(t.createdAt)],
)
