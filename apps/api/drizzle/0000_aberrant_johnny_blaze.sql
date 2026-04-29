CREATE EXTENSION IF NOT EXISTS "pgcrypto";--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS "pg_trgm";--> statement-breakpoint
CREATE TYPE "public"."application_status" AS ENUM('applied', 'screening', 'interview', 'offer', 'hired', 'rejected');--> statement-breakpoint
CREATE TABLE "applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"candidate_id" uuid NOT NULL,
	"job_title" text NOT NULL,
	"company" text NOT NULL,
	"status" "application_status" NOT NULL,
	"applied_at" date NOT NULL,
	"salary_expectation" integer,
	"source" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "candidates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"location" text,
	"linkedin_url" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_candidate_id_candidates_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidates"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "applications_candidate_id_idx" ON "applications" USING btree ("candidate_id");--> statement-breakpoint
CREATE INDEX "applications_status_idx" ON "applications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "applications_applied_at_idx" ON "applications" USING btree ("applied_at");--> statement-breakpoint
CREATE INDEX "applications_company_idx" ON "applications" USING btree ("company");--> statement-breakpoint
CREATE INDEX "applications_job_title_idx" ON "applications" USING btree ("job_title");--> statement-breakpoint
CREATE INDEX "applications_source_idx" ON "applications" USING btree ("source");--> statement-breakpoint
CREATE UNIQUE INDEX "candidates_email_unique" ON "candidates" USING btree ("email");--> statement-breakpoint
CREATE INDEX "candidates_name_idx" ON "candidates" USING btree ("name");--> statement-breakpoint
CREATE INDEX "candidates_location_idx" ON "candidates" USING btree ("location");--> statement-breakpoint
CREATE INDEX "candidates_phone_idx" ON "candidates" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "candidates_deleted_at_idx" ON "candidates" USING btree ("deleted_at");--> statement-breakpoint
CREATE INDEX "candidates_name_search_idx" ON "candidates" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "candidates_email_search_idx" ON "candidates" USING gin ("email" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "candidates_location_search_idx" ON "candidates" USING gin ("location" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "candidates_phone_search_idx" ON "candidates" USING gin ("phone" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "applications_job_title_search_idx" ON "applications" USING gin ("job_title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "applications_company_search_idx" ON "applications" USING gin ("company" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "applications_source_search_idx" ON "applications" USING gin ("source" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "applications_notes_search_idx" ON "applications" USING gin ("notes" gin_trgm_ops);--> statement-breakpoint
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
	NEW.updated_at = now();
	RETURN NEW;
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER candidates_set_updated_at
BEFORE UPDATE ON "candidates"
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();--> statement-breakpoint
CREATE TRIGGER applications_set_updated_at
BEFORE UPDATE ON "applications"
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
