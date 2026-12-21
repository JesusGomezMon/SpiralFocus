CREATE TABLE `appointments` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`contact_name` text,
	`phone_e164` text,
	`lead_id` text,
	`session_date` text NOT NULL,
	`session_time` text,
	`duration_minutes` integer DEFAULT 60 NOT NULL,
	`location` text,
	`notes` text,
	`status` text DEFAULT 'agendada' NOT NULL,
	`calendar_event_id` text,
	`created_by` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `appointments_date_idx` ON `appointments` (`session_date`);