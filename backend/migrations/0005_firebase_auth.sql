DROP TABLE `account`;--> statement-breakpoint
DROP TABLE `session`;--> statement-breakpoint
DROP TABLE `verification`;--> statement-breakpoint
ALTER TABLE `user` ADD `firebase_uid` text;--> statement-breakpoint
ALTER TABLE `user` ADD `last_seen_at` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `user_firebase_uid_unique` ON `user` (`firebase_uid`);