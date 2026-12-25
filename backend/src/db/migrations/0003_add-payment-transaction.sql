CREATE TYPE "public"."transaction_status" AS ENUM('created', 'success', 'failed');--> statement-breakpoint
CREATE TYPE "public"."booking_status_new" AS ENUM('confirmed', 'cancelled', 'payment_initiated', 'payment_failed', 'payment_success');--> statement-breakpoint
ALTER TABLE "bookings" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "bookings" ALTER COLUMN "status" TYPE "public"."booking_status_new" USING "status"::text::"public"."booking_status_new";--> statement-breakpoint
DROP TYPE "public"."booking_status";--> statement-breakpoint
ALTER TYPE "public"."booking_status_new" RENAME TO "booking_status";--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"booking_id" integer NOT NULL,
	"razorpay_order_id" varchar(100) NOT NULL,
	"razorpay_payment_id" varchar(100),
	"amount_paise" integer NOT NULL,
	"status" "transaction_status" DEFAULT 'created' NOT NULL,
	"razorpay_response" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "transactions_razorpay_order_id_unique" UNIQUE("razorpay_order_id"),
	CONSTRAINT "transactions_razorpay_payment_id_unique" UNIQUE("razorpay_payment_id")
);
--> statement-breakpoint
ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'payment_initiated';--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "hold_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "transaction_booking_id_idx" ON "transactions" USING btree ("booking_id");