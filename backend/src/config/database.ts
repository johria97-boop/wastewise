/**
 * database.ts — PostgreSQL connection pool
 *
 * Uses the `pg` library. If PostgreSQL is unavailable the pool creation
 * does NOT crash the process — all queries will fail gracefully and the
 * API will serve mock data as a fallback.
 */
import pg from "pg";
import { env } from "./environment.js";

const { Pool } = pg;

let pool: pg.Pool | null = null;
let dbAvailable = false;

function createPoolConfig(): pg.PoolConfig {
  if (env.DATABASE_URL) {
    return {
      connectionString: env.DATABASE_URL,
      ssl:
        env.DATABASE_URL.includes("supabase") ||
        env.DATABASE_URL.includes("neon") ||
        env.DATABASE_URL.includes("postgres")
          ? { rejectUnauthorized: false }
          : undefined,
      max: 20,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    };
  }

  return {
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    max: 20,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  };
}

export function getPool(): pg.Pool | null {
  if (!pool) {
    pool = new Pool(createPoolConfig());

    pool.on("error", (err) => {
      console.error("[DB] Pool error:", err.message);
      dbAvailable = false;
    });
  }
  return pool;
}

export async function ensureCitizenReportsColumns(): Promise<void> {
  const p = getPool();
  if (!p) return;

  const migrations = [
    "ALTER TABLE IF EXISTS citizen_reports ADD COLUMN IF NOT EXISTS user_id UUID",
    "ALTER TABLE IF EXISTS citizen_reports ADD COLUMN IF NOT EXISTS photo_url TEXT",
    "ALTER TABLE IF EXISTS citizen_reports ADD COLUMN IF NOT EXISTS latitude NUMERIC(10,6)",
    "ALTER TABLE IF EXISTS citizen_reports ADD COLUMN IF NOT EXISTS longitude NUMERIC(10,6)",
    "ALTER TABLE IF EXISTS citizen_reports ADD COLUMN IF NOT EXISTS issue_category VARCHAR(100)",
    "ALTER TABLE IF EXISTS citizen_reports ADD COLUMN IF NOT EXISTS description TEXT",
    "ALTER TABLE IF EXISTS citizen_reports ADD COLUMN IF NOT EXISTS external_ref VARCHAR(100)",
  ];

  for (const statement of migrations) {
    try {
      await p.query(statement);
    } catch (err: unknown) {
      console.warn("[DB] Failed to apply citizen_reports migration:", err instanceof Error ? err.message : String(err));
    }
  }
}

export async function connectDatabase(): Promise<boolean> {
  const p = getPool();
  if (!p) return false;

  try {
    const client = await p.connect();
    await client.query("SELECT 1");
    client.release();
    await ensureCitizenReportsColumns();
    dbAvailable = true;
    console.log("[DB] ✓ PostgreSQL connected");
    return true;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[DB] ✗ PostgreSQL unavailable — running in mock mode: ${message}`);
    dbAvailable = false;
    return false;
  }
}

export function isDatabaseAvailable(): boolean {
  return dbAvailable;
}

/**
 * Safe query helper — returns null if DB is unavailable.
 */
export async function query<T extends pg.QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<pg.QueryResult<T> | null> {
  if (!dbAvailable) return null;
  const p = getPool();
  if (!p) return null;
  try {
    return await p.query<T>(text, params);
  } catch (err: unknown) {
    console.error("[DB] Query error:", err instanceof Error ? err.message : err);
    return null;
  }
}
