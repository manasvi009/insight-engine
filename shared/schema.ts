import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth and Chat schemas
import { users } from "./models/auth";
import { conversations, messages } from "./models/chat";

export * from "./models/auth";
export * from "./models/chat";

// === TABLE DEFINITIONS ===

export const datasets = pgTable("datasets", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  filePath: text("file_path").notNull(), // Local path or storage key
  rowCount: integer("row_count"),
  columnNames: jsonb("column_names").$type<string[]>(),
  summary: jsonb("summary").$type<Record<string, any>>(), // Basic stats
  createdAt: timestamp("created_at").defaultNow(),
});

export const insights = pgTable("insights", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").references(() => datasets.id, { onDelete: "cascade" }).notNull(),
  type: text("type").notNull(), // 'chart', 'summary', 'trend', 'outlier'
  title: text("title").notNull(),
  description: text("description"),
  content: jsonb("content").notNull(), // Chart configuration or data
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const datasetsRelations = relations(datasets, ({ one, many }) => ({
  user: one(users, {
    fields: [datasets.userId],
    references: [users.id],
  }),
  insights: many(insights),
}));

export const insightsRelations = relations(insights, ({ one }) => ({
  dataset: one(datasets, {
    fields: [insights.datasetId],
    references: [datasets.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertDatasetSchema = createInsertSchema(datasets).omit({ id: true, createdAt: true });
export const insertInsightSchema = createInsertSchema(insights).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===

// Base types
export type Dataset = typeof datasets.$inferSelect;
export type InsertDataset = z.infer<typeof insertDatasetSchema>;
export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

// Request types
export type CreateDatasetRequest = InsertDataset;

// Response types
export type DatasetResponse = Dataset;
export type InsightResponse = Insight;

export interface AnalyzeDatasetRequest {
  datasetId: number;
  query?: string; // Optional specific question
}

export interface AnalysisResponse {
  insights: Insight[];
  summary: string;
}

// File upload response
export interface FileUploadResponse {
  id: number;
  filename: string;
  originalName: string;
}
