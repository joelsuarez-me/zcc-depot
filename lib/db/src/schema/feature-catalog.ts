import { pgTable, text, jsonb, boolean, timestamp, serial } from "drizzle-orm/pg-core";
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

/** Append-only successful imports. Changes contain coordinates/enums only, never cell values or URLs. */
export const featureCatalogImports = pgTable("feature_catalog_imports", {
  id: serial("id").primaryKey(),
  importedAt: timestamp("imported_at", { withTimezone: true }).notNull(),
  sourceModifiedAt: timestamp("source_modified_at", { withTimezone: true }),
  changes: jsonb("changes").notNull(),
});
export const insertFeatureCatalogImportSchema = createInsertSchema(featureCatalogImports).omit({ id: true });
export type FeatureCatalogImport = typeof featureCatalogImports.$inferSelect;
