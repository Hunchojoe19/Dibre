CREATE TABLE `tournament` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text DEFAULT 'league' NOT NULL,
	`match_format` text DEFAULT '11-a-side' NOT NULL,
	`status` text DEFAULT 'registration' NOT NULL,
	`location` text,
	`description` text,
	`prize` text,
	`max_teams` integer DEFAULT 8 NOT NULL,
	`start_date` integer NOT NULL,
	`end_date` integer,
	`accent_color` text,
	`organizer_id` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`organizer_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `tournament_status_idx` ON `tournament` (`status`,`start_date`);--> statement-breakpoint
CREATE TABLE `tournament_team` (
	`tournament_id` text NOT NULL,
	`team_id` text NOT NULL,
	`joined_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	PRIMARY KEY(`tournament_id`, `team_id`),
	FOREIGN KEY (`tournament_id`) REFERENCES `tournament`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_id`) REFERENCES `team`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tournament_team_team_idx` ON `tournament_team` (`team_id`);