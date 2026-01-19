import { 
  users, datasets, insights,
  type User, type InsertUser, type UpsertUser,
  type Dataset, type InsertDataset, 
  type Insight, type InsertInsight 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Datasets
  createDataset(dataset: InsertDataset): Promise<Dataset>;
  getDataset(id: number): Promise<Dataset | undefined>;
  listDatasets(userId: string): Promise<Dataset[]>;
  deleteDataset(id: number): Promise<void>;
  updateDatasetSummary(id: number, rowCount: number, columnNames: string[], summary: any): Promise<Dataset>;
  
  // Insights
  createInsight(insight: InsertInsight): Promise<Insight>;
  listInsights(datasetId: number): Promise<Insight[]>;
}

export class DatabaseStorage implements IStorage {
  // Auth methods (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Dataset methods
  async createDataset(dataset: InsertDataset): Promise<Dataset> {
    const [newDataset] = await db.insert(datasets).values(dataset).returning();
    return newDataset;
  }

  async getDataset(id: number): Promise<Dataset | undefined> {
    const [dataset] = await db.select().from(datasets).where(eq(datasets.id, id));
    return dataset;
  }

  async listDatasets(userId: string): Promise<Dataset[]> {
    return db
      .select()
      .from(datasets)
      .where(eq(datasets.userId, userId))
      .orderBy(desc(datasets.createdAt));
  }

  async deleteDataset(id: number): Promise<void> {
    // Insights will be deleted via cascade
    await db.delete(datasets).where(eq(datasets.id, id));
  }

  async updateDatasetSummary(id: number, rowCount: number, columnNames: string[], summary: any): Promise<Dataset> {
    const [updated] = await db
      .update(datasets)
      .set({ rowCount, columnNames, summary })
      .where(eq(datasets.id, id))
      .returning();
    return updated;
  }

  // Insight methods
  async createInsight(insight: InsertInsight): Promise<Insight> {
    const [newInsight] = await db.insert(insights).values(insight).returning();
    return newInsight;
  }

  async listInsights(datasetId: number): Promise<Insight[]> {
    return db
      .select()
      .from(insights)
      .where(eq(insights.datasetId, datasetId))
      .orderBy(desc(insights.createdAt));
  }
}

export const storage = new DatabaseStorage();
// Export authStorage for Replit Auth integration compatibility
export const authStorage = storage;
