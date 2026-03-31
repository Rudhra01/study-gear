import { pgTable, text, serial, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { collegesTable } from "./colleges";
import { usersTable } from "./users";

export const listingsTable = pgTable("listings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  condition: text("condition").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull().default("buy"),
  lendDuration: text("lend_duration"),
  lendTerms: text("lend_terms"),
  imageUrl: text("image_url"),
  available: boolean("available").notNull().default(true),
  collegeId: integer("college_id").notNull().references(() => collegesTable.id),
  sellerId: integer("seller_id").notNull().references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertListingSchema = createInsertSchema(listingsTable).omit({ id: true, createdAt: true });
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listingsTable.$inferSelect;
