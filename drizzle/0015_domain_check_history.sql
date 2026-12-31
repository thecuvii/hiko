CREATE TABLE `domain_check` (
	`id` text PRIMARY KEY NOT NULL,
	`domain_id` text NOT NULL,
	`organization_id` text NOT NULL,
	`checked_at` integer NOT NULL,
	`outcome` text NOT NULL,
	`reason` text,
	FOREIGN KEY (`domain_id`) REFERENCES `domain`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `domain_check_org_idx` ON `domain_check` (`organization_id`,`checked_at`);--> statement-breakpoint
CREATE INDEX `domain_check_domain_idx` ON `domain_check` (`domain_id`,`checked_at`);--> statement-breakpoint
CREATE INDEX `domain_check_checked_idx` ON `domain_check` (`checked_at`);