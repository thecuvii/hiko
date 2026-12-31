PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_audit` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`actor_type` text NOT NULL,
	`actor_id` text DEFAULT '' NOT NULL,
	`actor_name` text DEFAULT '' NOT NULL,
	`action` text NOT NULL,
	`target_id` text NOT NULL,
	`target_label` text DEFAULT '' NOT NULL,
	`details` text DEFAULT '{}' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_audit`("id", "organization_id", "actor_type", "actor_id", "actor_name", "action", "target_id", "target_label", "details", "created_at") SELECT a."id", a."organization_id",
	CASE WHEN a."actor_id" = 'system' THEN 'system' WHEN EXISTS (SELECT 1 FROM `api_key` k WHERE k."id" = a."actor_id") THEN 'api_key' ELSE 'user' END,
	CASE WHEN a."actor_id" = 'system' THEN '' ELSE a."actor_id" END,
	CASE WHEN a."actor_id" = 'system' THEN 'Mitos' ELSE COALESCE((SELECT COALESCE(NULLIF(u."name", ''), u."email") FROM `user` u WHERE u."id" = a."actor_id"), (SELECT k."name" FROM `api_key` k WHERE k."id" = a."actor_id"), '') END,
	CASE a."action"
		WHEN 'domain.created' THEN 'domain.connected'
		WHEN 'domain.enable' THEN 'domain.resumed'
		WHEN 'domain.disable' THEN 'domain.paused'
		WHEN 'domain.default' THEN 'domain.made_default'
		WHEN 'organization.updated' THEN 'organization.renamed'
		WHEN 'invitation.created' THEN 'invitation.sent'
		WHEN 'invitation.accepted' THEN 'member.joined'
		WHEN 'invite-link.accepted' THEN 'member.joined'
		WHEN 'invite-link.created' THEN 'invite_link.created'
		WHEN 'invite-link.revoked' THEN 'invite_link.revoked'
		WHEN 'api-key.created' THEN 'api_key.created'
		WHEN 'api-key.revoked' THEN 'api_key.revoked'
		WHEN 'member.role-changed' THEN 'member.role_changed'
		ELSE a."action" END,
	a."resource_id",
	-- Ids can repeat across tables (a bootstrap organization and the membership of its owner share one), so the action decides where the label comes from.
	COALESCE(CASE
		WHEN a."action" LIKE 'domain.%' THEN (SELECT d."hostname" || d."base_path" FROM `domain` d WHERE d."id" = a."resource_id")
		WHEN a."action" LIKE 'link.%' THEN (SELECT d."hostname" || d."base_path" || '/' || l."slug" FROM `link` l JOIN `domain` d ON d."id" = l."domain_id" WHERE l."id" = a."resource_id")
		WHEN a."action" LIKE 'api-key.%' THEN (SELECT k."name" FROM `api_key` k WHERE k."id" = a."resource_id")
		WHEN a."action" LIKE 'organization.%' THEN (SELECT o."name" FROM `organization` o WHERE o."id" = a."resource_id")
		WHEN a."action" LIKE 'invitation.%' THEN (SELECT i."email" FROM `invitation` i WHERE i."id" = a."resource_id")
		WHEN a."action" LIKE 'member.%' THEN (SELECT u."email" FROM `member` m JOIN `user` u ON u."id" = m."user_id" WHERE m."id" = a."resource_id")
	END, ''),
	'{}', a."created_at" FROM `audit` a;--> statement-breakpoint
DROP TABLE `audit`;--> statement-breakpoint
ALTER TABLE `__new_audit` RENAME TO `audit`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `audit_org_created_idx` ON `audit` (`organization_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `audit_org_target_idx` ON `audit` (`organization_id`,`target_id`,`created_at`);