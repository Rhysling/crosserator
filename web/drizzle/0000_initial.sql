CREATE TABLE `crosses` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`seed_plant_id` integer NOT NULL,
	`pollen_plant_id` integer NOT NULL,
	`cross_number_year` integer NOT NULL,
	`cross_number` integer NOT NULL,
	`cross_date` text NOT NULL,
	`thread_color` text,
	`cross_notes` text,
	`outcome_notes` text,
	`is_failed` integer DEFAULT false NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`modified_at` text NOT NULL,
	FOREIGN KEY (`seed_plant_id`) REFERENCES `plants`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pollen_plant_id`) REFERENCES `plants`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `crosses_seed_idx` ON `crosses` (`seed_plant_id`);--> statement-breakpoint
CREATE INDEX `crosses_pollen_idx` ON `crosses` (`pollen_plant_id`);--> statement-breakpoint
CREATE INDEX `crosses_year_number_idx` ON `crosses` (`cross_number_year`,`cross_number`);--> statement-breakpoint
CREATE TABLE `plant_pictures` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`plant_id` integer NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`backed_up_at` text,
	FOREIGN KEY (`plant_id`) REFERENCES `plants`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `plant_pictures_plant_idx` ON `plant_pictures` (`plant_id`);--> statement-breakpoint
CREATE TABLE `plants` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`plant_name` text NOT NULL,
	`genus_id` integer NOT NULL,
	`photo` text,
	`origin` text,
	`sepals` text,
	`reverse` text,
	`nectaries` text,
	`other` text,
	`form_id` integer DEFAULT 0 NOT NULL,
	`form_note` text,
	`foliage` text,
	`notes` text,
	`acquired_from` text,
	`acquired_date` text NOT NULL,
	`plant_status_id` integer NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`modified_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `plants_user_genus_idx` ON `plants` (`user_id`,`genus_id`);--> statement-breakpoint
CREATE INDEX `plants_user_name_idx` ON `plants` (`user_id`,`plant_name`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`display_name` text NOT NULL,
	`password_hash` text,
	`is_disabled` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (lower("email"));