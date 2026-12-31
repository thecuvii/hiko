ALTER TABLE `link` ADD `archived_at` integer;--> statement-breakpoint
ALTER TABLE `link` ADD `created_by_type` text DEFAULT 'system' NOT NULL;--> statement-breakpoint
ALTER TABLE `link` ADD `created_by_id` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `link` ADD `created_by_name` text DEFAULT '' NOT NULL;--> statement-breakpoint
UPDATE `link` SET `archived_at` = `updated_at` WHERE `enabled` = 0;--> statement-breakpoint
UPDATE `link` SET
	`created_by_type` = COALESCE((SELECT a.`actor_type` FROM `audit` a WHERE a.`target_id` = `link`.`id` AND a.`action` = 'link.created' ORDER BY a.`created_at` LIMIT 1), 'system'),
	`created_by_id` = COALESCE((SELECT a.`actor_id` FROM `audit` a WHERE a.`target_id` = `link`.`id` AND a.`action` = 'link.created' ORDER BY a.`created_at` LIMIT 1), ''),
	`created_by_name` = COALESCE((SELECT a.`actor_name` FROM `audit` a WHERE a.`target_id` = `link`.`id` AND a.`action` = 'link.created' ORDER BY a.`created_at` LIMIT 1), '');--> statement-breakpoint
ALTER TABLE `link` DROP COLUMN `enabled`;--> statement-breakpoint
UPDATE OR IGNORE `link_tag` SET `tag` = lower(`tag`);--> statement-breakpoint
DELETE FROM `link_tag` WHERE `tag` != lower(`tag`);
