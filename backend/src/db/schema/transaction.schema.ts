import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { bookings } from "./bookings.schema";
import { relations } from "drizzle-orm";

export const transactionStatusEnum = pgEnum("transaction_status", [
  "created",
  "success",
  "failed",
]);

export const transactions = pgTable(
  "transactions",
  {
    id: serial("id").primaryKey(),

    bookingId: integer("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "restrict" }),

    razorpayOrderId: varchar("razorpay_order_id", { length: 100 })
      .notNull()
      .unique(),

    razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }).unique(),

    amountPaise: integer("amount_paise").notNull(),

    status: transactionStatusEnum("status").default("created").notNull(),

    razorpayResponse: jsonb("razorpay_response"),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("transaction_booking_id_idx").on(table.bookingId)],
);

export const transactionsRelations = relations(transactions, ({ one }) => ({
  booking: one(bookings, {
    fields: [transactions.bookingId],
    references: [bookings.id],
  }),
}));

export type TransactionRow = typeof transactions.$inferSelect;
export type NewTransactionRow = typeof transactions.$inferInsert;