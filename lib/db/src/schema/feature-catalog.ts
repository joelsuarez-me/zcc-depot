import { pgTable, text, jsonb, boolean, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

/** Sanitized catalog and last-good state only; never source workbook bytes or credentials. */
export const featureCatalogState = pgTable("feature_catalog_state", {
  id: text("id").primaryKey(),
  snapshot: jsonb("snapshot").notNull(),
  linkChecks: jsonb("link_checks").notNull().default(sql`'[]'::jsonb`),
  linkCheckRunning: boolean("link_check_running").notNull().default(false),
  linkCheckStartedAt: timestamp("link_check_started_at", { withTimezone: true }),
});
export const insertFeatureCatalogStateSchema = createInsertSchema(featureCatalogState);
export type FeatureCatalogState = typeof featureCatalogState.$inferSelect;
