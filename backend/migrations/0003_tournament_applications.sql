ALTER TABLE `tournament_team` ADD `status` text DEFAULT 'approved' NOT NULL;--> statement-breakpoint
ALTER TABLE `tournament_team` ADD `message` text;--> statement-breakpoint
ALTER TABLE `tournament_team` ADD `applied_by` text REFERENCES user(id);--> statement-breakpoint
ALTER TABLE `tournament_team` ADD `decided_at` integer;