import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  eventCode: varchar("event_code", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  venue: varchar("venue", { length: 200 }).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  dateTime: timestamp("date_time", { withTimezone: true }).notNull(),
  pricePaise: integer("price_paise").notNull(),
  totalSeats: integer("total_seats").notNull(),
  seatsAvailable: integer("seats_available").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type EventRow = typeof events.$inferSelect;
export type NewEventRow = typeof events.$inferInsert;
