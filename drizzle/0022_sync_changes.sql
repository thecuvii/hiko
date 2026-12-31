CREATE TABLE `sync_change` (
	`organization_id` text NOT NULL,
	`entity` text NOT NULL,
	`entity_id` text NOT NULL,
	`sync_id` integer NOT NULL,
	PRIMARY KEY(`organization_id`, `entity`, `entity_id`)
);
--> statement-breakpoint
CREATE INDEX `sync_change_org_sync_idx` ON `sync_change` (`organization_id`,`sync_id`);--> statement-breakpoint
CREATE INDEX `sync_change_sync_idx` ON `sync_change` (`sync_id`);--> statement-breakpoint
CREATE TABLE `sync_clock` (
	`id` integer PRIMARY KEY NOT NULL,
	`value` integer NOT NULL
);
