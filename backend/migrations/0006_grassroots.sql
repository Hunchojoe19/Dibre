CREATE TABLE `contact_request` (
	`id` text PRIMARY KEY NOT NULL,
	`partner_id` text NOT NULL,
	`talent_user_id` text NOT NULL,
	`message` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`responded_at` integer,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`partner_id`) REFERENCES `partner`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`talent_user_id`) REFERENCES `talent_profile`(`user_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `contact_talent_idx` ON `contact_request` (`talent_user_id`);--> statement-breakpoint
CREATE INDEX `contact_partner_idx` ON `contact_request` (`partner_id`);--> statement-breakpoint
CREATE TABLE `partner` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`city` text,
	`website` text,
	`about` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`verified_at` integer,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `partner_owner_idx` ON `partner` (`owner_id`);--> statement-breakpoint
CREATE TABLE `shortlist` (
	`partner_id` text NOT NULL,
	`talent_user_id` text NOT NULL,
	`note` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	PRIMARY KEY(`partner_id`, `talent_user_id`),
	FOREIGN KEY (`partner_id`) REFERENCES `partner`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`talent_user_id`) REFERENCES `talent_profile`(`user_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `shortlist_talent_idx` ON `shortlist` (`talent_user_id`);--> statement-breakpoint
CREATE TABLE `talent_clip` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`title` text NOT NULL,
	`skill` text NOT NULL,
	`video_url` text NOT NULL,
	`content_type` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`views` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `talent_profile`(`user_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `talent_clip_user_idx` ON `talent_clip` (`user_id`);--> statement-breakpoint
CREATE TABLE `talent_profile` (
	`user_id` text PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`position` text NOT NULL,
	`secondary_position` text,
	`strong_foot` text DEFAULT 'right' NOT NULL,
	`height_cm` integer,
	`date_of_birth` text NOT NULL,
	`city` text,
	`bio` text,
	`skills` text DEFAULT '[]' NOT NULL,
	`visibility` text DEFAULT 'public' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `talent_position_idx` ON `talent_profile` (`position`);--> statement-breakpoint
CREATE INDEX `talent_city_idx` ON `talent_profile` (`city`);