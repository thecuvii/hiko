-- Every existing link gets its own sync id, so a first read pages through them like later changes.
INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) SELECT organization_id, 'links', id, ROW_NUMBER() OVER (ORDER BY organization_id, id) FROM link;
--> statement-breakpoint
INSERT INTO sync_clock (id, value) VALUES (1, (SELECT count(*) FROM link));
--> statement-breakpoint
CREATE TRIGGER sync_link_insert AFTER INSERT ON `link` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.id, (SELECT value FROM sync_clock WHERE id = 1));
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_update AFTER UPDATE ON `link` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.id, (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_counts AFTER UPDATE OF domain_id, archived_at, expires_at ON `link`
  WHEN NEW.domain_id IS NOT OLD.domain_id OR NEW.archived_at IS NOT OLD.archived_at OR NEW.expires_at IS NOT OLD.expires_at
BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_delete AFTER DELETE ON `link` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'links' AND entity_id = OLD.id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'links', OLD.id, (SELECT value FROM sync_clock WHERE id = 1));
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'domains', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_tag_insert AFTER INSERT ON `link_tag` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.link_id, (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_tag_delete AFTER DELETE ON `link_tag` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'links' AND entity_id = OLD.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'links', OLD.link_id, (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_alias_insert AFTER INSERT ON `link_alias` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.link_id, (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_alias_update AFTER UPDATE ON `link_alias` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'links' AND entity_id = NEW.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'links', NEW.link_id, (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_link_alias_delete AFTER DELETE ON `link_alias` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'links' AND entity_id = OLD.link_id;
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'links', OLD.link_id, (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_domain_insert AFTER INSERT ON `domain` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_domain_update AFTER UPDATE ON `domain` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_domain_delete AFTER DELETE ON `domain` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'domains', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_domain_check_insert AFTER INSERT ON `domain_check` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'domains' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'domains', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_utm_template_insert AFTER INSERT ON `utm_template` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'utmTemplates' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'utmTemplates', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_utm_template_update AFTER UPDATE ON `utm_template` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'utmTemplates' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'utmTemplates', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_utm_template_delete AFTER DELETE ON `utm_template` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'utmTemplates' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'utmTemplates', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_api_key_insert AFTER INSERT ON `api_key` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'apiKeys' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'apiKeys', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_api_key_update AFTER UPDATE ON `api_key` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'apiKeys' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'apiKeys', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_api_key_delete AFTER DELETE ON `api_key` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'apiKeys' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'apiKeys', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_member_insert AFTER INSERT ON `member` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_member_update AFTER UPDATE ON `member` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_member_delete AFTER DELETE ON `member` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_invitation_insert AFTER INSERT ON `invitation` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_invitation_update AFTER UPDATE ON `invitation` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_invitation_delete AFTER DELETE ON `invitation` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_invite_link_insert AFTER INSERT ON `invite_link` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_invite_link_update AFTER UPDATE ON `invite_link` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_invite_link_delete AFTER DELETE ON `invite_link` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'roster' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_audit_insert AFTER INSERT ON `audit` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'audit' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'audit', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_analytics_share_insert AFTER INSERT ON `analytics_share` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'analyticsShares' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'analyticsShares', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_analytics_share_update AFTER UPDATE ON `analytics_share` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.organization_id AND entity = 'analyticsShares' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.organization_id, 'analyticsShares', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_analytics_share_delete AFTER DELETE ON `analytics_share` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = OLD.organization_id AND entity = 'analyticsShares' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (OLD.organization_id, 'analyticsShares', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_organization_update AFTER UPDATE ON `organization` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE organization_id = NEW.id AND entity = 'organization' AND entity_id = '';
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) VALUES (NEW.id, 'organization', '', (SELECT value FROM sync_clock WHERE id = 1));
END;
--> statement-breakpoint
CREATE TRIGGER sync_user_update AFTER UPDATE OF name, email, image ON `user` BEGIN
  UPDATE sync_clock SET value = value + 1 WHERE id = 1;
  DELETE FROM sync_change WHERE entity = 'roster' AND entity_id = '' AND organization_id IN (SELECT organization_id FROM member WHERE user_id = NEW.id);
  INSERT INTO sync_change (organization_id, entity, entity_id, sync_id) SELECT organization_id, 'roster', '', (SELECT value FROM sync_clock WHERE id = 1) FROM member WHERE user_id = NEW.id;
END;
