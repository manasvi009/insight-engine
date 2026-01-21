import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "@shared/schema";

// Use a local SQLite file or in-memory database for development
const sqlitePath = process.env.DATABASE_URL || "./sqlite.db";
const sqlite = new Database(sqlitePath);

export const db = drizzle(sqlite, { schema });
