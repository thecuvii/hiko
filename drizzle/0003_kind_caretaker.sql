DROP INDEX `domain_hostname_unique`;--> statement-breakpoint
ALTER TABLE `domain` ADD `base_path` text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `domain_address_unique` ON `domain` (`hostname`,`base_path`);
