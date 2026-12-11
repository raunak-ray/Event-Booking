CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_code" varchar(50) NOT NULL,
	"name" varchar(150) NOT NULL,
	"description" text,
	"image_url" text,
	"venue" varchar(200) NOT NULL,
	"category" varchar(80) NOT NULL,
	"date_time" timestamp with time zone NOT NULL,
	"price_paise" integer NOT NULL,
	"total_seats" integer NOT NULL,
	"seats_available" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "events_event_code_unique" UNIQUE("event_code")
);
