CREATE TABLE `content_ideas` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`lead_id` text NOT NULL,
	`project_id` text,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`body` text,
	`status` text DEFAULT 'idea' NOT NULL,
	`actor` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `content_ideas_lead_idx` ON `content_ideas` (`lead_id`);--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`key` text PRIMARY KEY NOT NULL,
	`window_start` integer NOT NULL,
	`count` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE `projects` ADD `session_time` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `revenue_cents` integer;--> statement-breakpoint
ALTER TABLE `projects` ADD `delivered_at` integer;--> statement-breakpoint
ALTER TABLE `projects` ADD `calendar_event_id` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `notes` text;--> statement-breakpoint
CREATE UNIQUE INDEX `projects_quote_uq` ON `projects` (`quote_id`);--> statement-breakpoint
CREATE INDEX `projects_renewal_idx` ON `projects` (`next_renewal`);