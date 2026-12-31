ALTER TABLE `link` ADD `write_operation` text;
--> statement-breakpoint
ALTER TABLE `organization` ADD `initialized_at` integer;
--> statement-breakpoint
ALTER TABLE `sync_clock` ADD `epoch` text DEFAULT '' NOT NULL;
--> statement-breakpoint
INSERT INTO `sync_clock` (`id`, `value`, `epoch`) VALUES (1, COALESCE((SELECT MAX(`sync_id`) FROM `sync_change`), 0), lower(hex(randomblob(8)))) ON CONFLICT(`id`) DO UPDATE SET `epoch` = CASE WHEN `sync_clock`.`epoch` = '' THEN excluded.`epoch` ELSE `sync_clock`.`epoch` END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_link_insert AFTER INSERT ON `link` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_update`;
--> statement-breakpoint
CREATE TRIGGER sync_link_update AFTER UPDATE ON `link` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_counts`;
--> statement-breakpoint
CREATE TRIGGER sync_link_counts AFTER UPDATE OF domain_id, archived_at, expires_at ON `link`
  WHEN NEW.domain_id IS NOT OLD.domain_id OR NEW.archived_at IS NOT OLD.archived_at OR NEW.expires_at IS NOT OLD.expires_at
BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_link_delete AFTER DELETE ON `link` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'links' AND entity_id = OLD.id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'links', OLD.id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'domains', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_tag_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_link_tag_insert AFTER INSERT ON `link_tag` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.link_id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_tag_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_link_tag_delete AFTER DELETE ON `link_tag` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'links' AND entity_id = OLD.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'links', OLD.link_id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_alias_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_link_alias_insert AFTER INSERT ON `link_alias` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.link_id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_alias_update`;
--> statement-breakpoint
CREATE TRIGGER sync_link_alias_update AFTER UPDATE ON `link_alias` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.link_id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_link_alias_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_link_alias_delete AFTER DELETE ON `link_alias` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'links' AND entity_id = OLD.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'links', OLD.link_id, COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_domain_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_domain_insert AFTER INSERT ON `domain` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_domain_update`;
--> statement-breakpoint
CREATE TRIGGER sync_domain_update AFTER UPDATE ON `domain` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_domain_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_domain_delete AFTER DELETE ON `domain` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'domains', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_domain_check_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_domain_check_insert AFTER INSERT ON `domain_check` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_utm_template_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_utm_template_insert AFTER INSERT ON `utm_template` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'utmTemplates' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'utmTemplates', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_utm_template_update`;
--> statement-breakpoint
CREATE TRIGGER sync_utm_template_update AFTER UPDATE ON `utm_template` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'utmTemplates' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'utmTemplates', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_utm_template_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_utm_template_delete AFTER DELETE ON `utm_template` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'utmTemplates' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'utmTemplates', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_api_key_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_api_key_insert AFTER INSERT ON `api_key` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'apiKeys' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'apiKeys', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_api_key_update`;
--> statement-breakpoint
CREATE TRIGGER sync_api_key_update AFTER UPDATE ON `api_key` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'apiKeys' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'apiKeys', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_api_key_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_api_key_delete AFTER DELETE ON `api_key` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'apiKeys' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'apiKeys', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_member_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_member_insert AFTER INSERT ON `member` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_member_update`;
--> statement-breakpoint
CREATE TRIGGER sync_member_update AFTER UPDATE ON `member` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_member_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_member_delete AFTER DELETE ON `member` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_invitation_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_invitation_insert AFTER INSERT ON `invitation` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_invitation_update`;
--> statement-breakpoint
CREATE TRIGGER sync_invitation_update AFTER UPDATE ON `invitation` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_invitation_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_invitation_delete AFTER DELETE ON `invitation` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_invite_link_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_invite_link_insert AFTER INSERT ON `invite_link` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_invite_link_update`;
--> statement-breakpoint
CREATE TRIGGER sync_invite_link_update AFTER UPDATE ON `invite_link` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_invite_link_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_invite_link_delete AFTER DELETE ON `invite_link` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_audit_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_audit_insert AFTER INSERT ON `audit` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'audit' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'audit', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_analytics_share_insert`;
--> statement-breakpoint
CREATE TRIGGER sync_analytics_share_insert AFTER INSERT ON `analytics_share` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'analyticsShares' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'analyticsShares', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_analytics_share_update`;
--> statement-breakpoint
CREATE TRIGGER sync_analytics_share_update AFTER UPDATE ON `analytics_share` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'analyticsShares' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'analyticsShares', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_analytics_share_delete`;
--> statement-breakpoint
CREATE TRIGGER sync_analytics_share_delete AFTER DELETE ON `analytics_share` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'analyticsShares' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'analyticsShares', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_organization_update`;
--> statement-breakpoint
CREATE TRIGGER sync_organization_update AFTER UPDATE OF name, slug, logo, metadata ON `organization`
  WHEN NEW.name IS NOT OLD.name OR NEW.slug IS NOT OLD.slug OR NEW.logo IS NOT OLD.logo OR NEW.metadata IS NOT OLD.metadata
BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE organization_id = NEW.id AND entity = 'organization' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.id, 'organization', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1));
END;
--> statement-breakpoint
DROP TRIGGER IF EXISTS `sync_user_update`;
--> statement-breakpoint
CREATE TRIGGER sync_user_update AFTER UPDATE OF name, email, image ON `user` BEGIN
  INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0) + 1, lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET value = value + 1;
  DELETE FROM sync_change WHERE entity = 'roster' AND entity_id = '' AND organization_id IN (SELECT organization_id FROM member WHERE user_id = NEW.id);
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) SELECT organization_id, 'roster', '', COALESCE((SELECT value FROM sync_clock WHERE id = 1), 1) FROM member WHERE user_id = NEW.id;
END;
--> statement-breakpoint
UPDATE `organization` SET `initialized_at` = `created_at` WHERE `default_for_user_id` IS NOT NULL AND `initialized_at` IS NULL AND EXISTS (SELECT 1 FROM `audit` WHERE `audit`.`id` = 'org-created:' || `organization`.`id`);
