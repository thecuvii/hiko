CREATE TABLE `link_image_object` (
	`key` text PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`organization_id` text NOT NULL,
	`state` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `link_image_object_url_idx` ON `link_image_object` (`url`);--> statement-breakpoint
CREATE INDEX `link_image_object_state_idx` ON `link_image_object` (`state`,`created_at`);--> statement-breakpoint
CREATE TABLE `utm_template` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`name` text NOT NULL,
	`source` text NOT NULL,
	`medium` text NOT NULL,
	`campaign` text NOT NULL,
	`content` text NOT NULL,
	`term` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `utm_template_org_idx` ON `utm_template` (`organization_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `utm_template_org_name_idx` ON `utm_template` (`organization_id`,`name`);
