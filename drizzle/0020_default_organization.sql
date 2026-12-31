ALTER TABLE `organization` ADD `default_for_user_id` text REFERENCES user(id) ON DELETE CASCADE;
--> statement-breakpoint
CREATE UNIQUE INDEX `organization_default_for_user_id_unique` ON `organization` (`default_for_user_id`);
--> statement-breakpoint
DROP TRIGGER IF EXISTS member_keep_owner_on_update;
--> statement-breakpoint
DROP TRIGGER IF EXISTS member_keep_owner_on_delete;
--> statement-breakpoint
DROP TRIGGER IF EXISTS domain_path_overlap_insert;
--> statement-breakpoint
DROP TRIGGER IF EXISTS domain_path_overlap_update;
