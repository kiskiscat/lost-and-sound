CREATE TABLE `Room` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`puzzle` integer NOT NULL,
	`guess` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Room_key_unique` ON `Room` (`key`);