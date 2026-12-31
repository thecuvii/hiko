ALTER TABLE `api_key` ADD `last_used_at` integer;--> statement-breakpoint
-- Keys keep the last use request throttling already recorded.
UPDATE `api_key` SET `last_used_at` = (SELECT `last_request` FROM `rate_limit` WHERE `rate_limit`.`key` = 'api:' || `api_key`.`id`);--> statement-breakpoint
CREATE INDEX `audit_org_actor_idx` ON `audit` (`organization_id`,`actor_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `link_org_domain_idx` ON `link` (`organization_id`,`domain_id`);--> statement-breakpoint
CREATE INDEX `link_org_creator_idx` ON `link` (`organization_id`,`created_by_id`);