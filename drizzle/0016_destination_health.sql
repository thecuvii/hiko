ALTER TABLE `link` ADD `destination_status` text;--> statement-breakpoint
ALTER TABLE `link` ADD `destination_checked_at` integer;--> statement-breakpoint
CREATE INDEX `link_destination_checked_idx` ON `link` (`destination_checked_at`);