DROP INDEX `link_image_object_url_idx`;--> statement-breakpoint
ALTER TABLE `link_image_object` DROP COLUMN `url`;--> statement-breakpoint
ALTER TABLE `link_image_object` ADD `staging_key` text;--> statement-breakpoint
CREATE INDEX `link_image_object_staging_idx` ON `link_image_object` (`staging_key`,`created_at`);--> statement-breakpoint
-- Unfinished uploads from before staging keys were recorded can never complete; maintenance removes their objects.
UPDATE `link_image_object` SET `state` = 'revoked' WHERE `state` = 'pending';
