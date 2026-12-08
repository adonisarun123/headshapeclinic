CREATE TYPE "public"."page_status" AS ENUM('draft', 'published', 'held', 'retired');--> statement-breakpoint
CREATE TYPE "public"."page_template" AS ENUM('home', 'directory', 'contact', 'foundation', 'policies', 'condition', 'overview', 'therapy', 'procedures', 'service', 'article', 'safety_hold', 'profile', 'generic');--> statement-breakpoint
CREATE TYPE "public"."request_state" AS ENUM('new', 'assigned', 'contacted', 'confirmed', 'closed');--> statement-breakpoint
CREATE TYPE "public"."review_state" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'published', 'superseded');--> statement-breakpoint
CREATE TYPE "public"."role_type" AS ENUM('surgeon', 'doctor', 'orthotist', 'technical', 'operations');--> statement-breakpoint
CREATE TYPE "public"."venue_kind" AS ENUM('clinic', 'hospital_partner');--> statement-breakpoint
CREATE TYPE "public"."visit_mode" AS ENUM('in_person', 'video');--> statement-breakpoint
CREATE TYPE "public"."visit_preference" AS ENUM('in_person', 'video', 'help_me_choose');--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text,
	"detail" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "consultation_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"payload_hash" text NOT NULL,
	"guardian_name_enc" text NOT NULL,
	"phone_enc" text NOT NULL,
	"email_enc" text,
	"city" text NOT NULL,
	"city_is_listed" boolean NOT NULL,
	"visit_preference" "visit_preference" NOT NULL,
	"notice_version" text NOT NULL,
	"consent_at" timestamp with time zone NOT NULL,
	"state" "request_state" DEFAULT 'new' NOT NULL,
	"assignee_id" uuid,
	"confirmed_for" timestamp with time zone,
	"confirmed_mode" "visit_mode",
	"confirmed_by" uuid,
	"payment_state" text DEFAULT 'none' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deletion_due_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "coverage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_slug" text NOT NULL,
	"city" text NOT NULL,
	"mode" "visit_mode" NOT NULL,
	"venue_id" uuid,
	"contact_route" text,
	"approved" boolean DEFAULT false NOT NULL,
	"verified_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"delivery_key" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"locked_until" timestamp with time zone,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"title" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"seo_title" text,
	"seo_description" text,
	"blocks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"author_person_slug" text,
	"reviewer_person_slug" text,
	"state" "review_state" DEFAULT 'draft' NOT NULL,
	"reviewed_at" timestamp with time zone,
	"next_review_at" timestamp with time zone,
	"review_comment" text,
	"created_by" uuid,
	"approved_by" uuid,
	"approved_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_topics" (
	"page_id" uuid NOT NULL,
	"topic" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"path" text NOT NULL,
	"template" "page_template" NOT NULL,
	"locale" text DEFAULT 'en-IN' NOT NULL,
	"status" "page_status" DEFAULT 'draft' NOT NULL,
	"live_revision_id" uuid,
	"nav_label" text,
	"parent_path" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone,
	"original_published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pages_path_format" CHECK ("pages"."path" ~ '^/([a-z0-9-]+(/[a-z0-9-]+)*)?$')
);
--> statement-breakpoint
CREATE TABLE "people" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"role_type" "role_type" NOT NULL,
	"designation" text NOT NULL,
	"organisation" text,
	"is_physician" boolean DEFAULT false NOT NULL,
	"qualifications" text[] DEFAULT '{}'::text[] NOT NULL,
	"areas_of_practice" text[] DEFAULT '{}'::text[] NOT NULL,
	"languages" text[] DEFAULT '{}'::text[] NOT NULL,
	"locations" text[] DEFAULT '{}'::text[] NOT NULL,
	"bio" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"portrait_url" text,
	"portrait_alt" text,
	"same_as" text[] DEFAULT '{}'::text[] NOT NULL,
	"seo_description" text,
	"status" "page_status" DEFAULT 'published' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "redirects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" text NOT NULL,
	"target" text,
	"status_code" integer DEFAULT 308 NOT NULL,
	"reason" text,
	"active_from" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "redirects_status" CHECK ("redirects"."status_code" in (301, 308, 410)),
	CONSTRAINT "redirects_no_loop" CHECK ("redirects"."target" is null or "redirects"."target" <> "redirects"."source")
);
--> statement-breakpoint
CREATE TABLE "request_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"type" text NOT NULL,
	"actor_id" uuid,
	"provider_ref" text,
	"outcome" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_by" uuid,
	"reason" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"value" jsonb NOT NULL,
	"version" integer NOT NULL,
	"updated_by" uuid,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "staff_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"roles" text[] DEFAULT '{}'::text[] NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "venues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"kind" "venue_kind" NOT NULL,
	"name" text NOT NULL,
	"street_address" text,
	"locality" text NOT NULL,
	"region" text,
	"postal_code" text,
	"country" text DEFAULT 'IN' NOT NULL,
	"phone" text,
	"lat" double precision,
	"lng" double precision,
	"hours" jsonb,
	"map_url" text,
	"verified_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "coverage" ADD CONSTRAINT "coverage_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_jobs" ADD CONSTRAINT "notification_jobs_request_id_consultation_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."consultation_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_revisions" ADD CONSTRAINT "page_revisions_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_topics" ADD CONSTRAINT "page_topics_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_events" ADD CONSTRAINT "request_events_request_id_consultation_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."consultation_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_log_created_idx" ON "audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "consultation_requests_reference_uq" ON "consultation_requests" USING btree ("reference");--> statement-breakpoint
CREATE UNIQUE INDEX "consultation_requests_idem_uq" ON "consultation_requests" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "consultation_requests_state_created_idx" ON "consultation_requests" USING btree ("state","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "coverage_service_city_mode_uq" ON "coverage" USING btree ("service_slug","city","mode");--> statement-breakpoint
CREATE UNIQUE INDEX "notification_jobs_delivery_key_uq" ON "notification_jobs" USING btree ("delivery_key");--> statement-breakpoint
CREATE INDEX "notification_jobs_due_idx" ON "notification_jobs" USING btree ("status","next_attempt_at");--> statement-breakpoint
CREATE UNIQUE INDEX "page_revisions_page_version_uq" ON "page_revisions" USING btree ("page_id","version");--> statement-breakpoint
CREATE INDEX "page_revisions_next_review_idx" ON "page_revisions" USING btree ("next_review_at");--> statement-breakpoint
CREATE UNIQUE INDEX "page_topics_uq" ON "page_topics" USING btree ("page_id","topic");--> statement-breakpoint
CREATE INDEX "page_topics_topic_idx" ON "page_topics" USING btree ("topic");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_path_uq" ON "pages" USING btree ("path");--> statement-breakpoint
CREATE INDEX "pages_status_idx" ON "pages" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "people_slug_uq" ON "people" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "redirects_source_uq" ON "redirects" USING btree ("source");--> statement-breakpoint
CREATE INDEX "request_events_request_idx" ON "request_events" USING btree ("request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "request_events_provider_ref_uq" ON "request_events" USING btree ("provider_ref");--> statement-breakpoint
CREATE UNIQUE INDEX "staff_users_email_uq" ON "staff_users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "venues_slug_uq" ON "venues" USING btree ("slug");