CREATE TABLE `analytics_share` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`filter` text NOT NULL,
	`window` text NOT NULL,
	`scope` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`revoked_at` integer,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `analytics_share_org_created_idx` ON `analytics_share` (`organization_id`,`created_at`);