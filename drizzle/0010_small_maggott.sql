ALTER TABLE `link` ADD `password_hash` text;--> statement-breakpoint
ALTER TABLE `link` ADD `ios` text;--> statement-breakpoint
ALTER TABLE `link` ADD `android` text;--> statement-breakpoint
ALTER TABLE `link` ADD `geo` text DEFAULT '{}' NOT NULL;