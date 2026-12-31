ALTER TABLE `domain` ADD `last_checked_at` integer;--> statement-breakpoint
UPDATE `domain` SET `is_default` = 0 WHERE `is_default` = 1 AND `id` <> (SELECT d.`id` FROM `domain` d WHERE d.`organization_id` = `domain`.`organization_id` AND d.`is_default` = 1 ORDER BY d.`created_at`, d.`id` LIMIT 1);--> statement-breakpoint
CREATE UNIQUE INDEX `domain_default_unique` ON `domain` (`organization_id`) WHERE `is_default` = 1;
