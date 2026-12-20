CREATE TABLE `daily_activity` (
	`date` text PRIMARY KEY NOT NULL,
	`prospects_contacted` integer DEFAULT 0 NOT NULL,
	`revenue_delivered_cents` integer DEFAULT 0 NOT NULL,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`category` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`project_id` text,
	`campaign` text,
	`receipt_reference` text,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `integration_errors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`source` text NOT NULL,
	`step` text NOT NULL,
	`message` text NOT NULL,
	`external_id` text,
	`resolved` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lead_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`lead_id` text NOT NULL,
	`type` text NOT NULL,
	`from_status` text,
	`to_status` text,
	`note` text,
	`actor` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `lead_events_lead_idx` ON `lead_events` (`lead_id`);--> statement-breakpoint
CREATE TABLE `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`business_name` text,
	`contact_name` text NOT NULL,
	`status` text DEFAULT 'nuevo' NOT NULL,
	`priority` text DEFAULT 'media' NOT NULL,
	`service_interest` text,
	`next_followup_at` text,
	`phone_e164` text,
	`source` text NOT NULL,
	`campaign` text,
	`adset` text,
	`ad_id` text,
	`external_id` text,
	`desired_date` text,
	`estimated_budget_cents` integer,
	`sector` text,
	`city` text,
	`instagram` text,
	`email` text,
	`owner` text,
	`last_contact_at` integer,
	`notes` text,
	`consent_status` text DEFAULT 'pendiente' NOT NULL,
	`consent_at` integer,
	`do_not_contact` integer DEFAULT false NOT NULL,
	`lost_reason` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`service_interest`) REFERENCES `packages`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `leads_source_external_uq` ON `leads` (`source`,`external_id`) WHERE "leads"."external_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX `leads_phone_uq` ON `leads` (`phone_e164`) WHERE "leads"."phone_e164" is not null;--> statement-breakpoint
CREATE INDEX `leads_status_idx` ON `leads` (`status`);--> statement-breakpoint
CREATE INDEX `leads_followup_idx` ON `leads` (`next_followup_at`);--> statement-breakpoint
CREATE TABLE `packages` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`line` text NOT NULL,
	`price_cents` integer NOT NULL,
	`deliverables` text NOT NULL,
	`production_minutes` integer,
	`revision_limit` integer,
	`estimated_cost_cents` integer,
	`active` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`notes` text
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`quote_id` text NOT NULL,
	`lead_id` text NOT NULL,
	`date` text NOT NULL,
	`type` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`method` text NOT NULL,
	`verified` integer DEFAULT false NOT NULL,
	`verified_at` integer,
	`reference` text,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`quote_id`) REFERENCES `quotes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `payments_quote_idx` ON `payments` (`quote_id`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`lead_id` text NOT NULL,
	`quote_id` text NOT NULL,
	`session_date` text,
	`location` text,
	`status` text DEFAULT 'programado' NOT NULL,
	`delivery_due` text,
	`delivery_url` text,
	`approval_status` text DEFAULT 'pendiente' NOT NULL,
	`publication_permission` text DEFAULT 'pendiente' NOT NULL,
	`feedback` text,
	`next_renewal` text,
	`actual_minutes` integer,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`quote_id`) REFERENCES `quotes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `quotes` (
	`id` text PRIMARY KEY NOT NULL,
	`lead_id` text NOT NULL,
	`package_id` text NOT NULL,
	`description` text,
	`subtotal_cents` integer NOT NULL,
	`extras_cents` integer DEFAULT 0 NOT NULL,
	`total_cents` integer NOT NULL,
	`deposit_cents` integer NOT NULL,
	`valid_until` text NOT NULL,
	`status` text DEFAULT 'borrador' NOT NULL,
	`approved_by` text,
	`approved_at` integer,
	`document_url` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `quotes_lead_idx` ON `quotes` (`lead_id`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
