CREATE TABLE `link_alias` (
	`domain_id` text NOT NULL,
	`slug` text NOT NULL,
	`link_id` text NOT NULL,
	`organization_id` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`domain_id`, `slug`),
	FOREIGN KEY (`link_id`,`organization_id`) REFERENCES `link`(`id`,`organization_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`domain_id`,`organization_id`) REFERENCES `domain`(`id`,`organization_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `link_alias_link_idx` ON `link_alias` (`link_id`);--> statement-breakpoint
ALTER TABLE `domain` ADD `fallback_url` text;