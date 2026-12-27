CREATE TYPE "public"."payment_method" AS ENUM('credito', 'debito', 'pix');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('approved', 'pending');--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"subject" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "payment_method" "payment_method" DEFAULT 'credito' NOT NULL;--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "payment_status" "payment_status" DEFAULT 'approved' NOT NULL;