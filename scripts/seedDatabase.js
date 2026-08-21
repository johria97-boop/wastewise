#!/usr/bin/env node
/**
 * scripts/seedDatabase.js
 * 
 * Seeds the WasteWise PostgreSQL database with demo data.
 * 
 * Usage:
 *   node scripts/seedDatabase.js
 * 
 * Requires DATABASE_URL or individual DB_* vars in backend/.env
 */

import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import { config } from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load backend env
config({ path: join(__dirname, "../backend/.env") });

const { Client } = pg;

const client = new Client({
  host: process.env.DB_HOST ?? "localhost",
  port: parseInt(process.env.DB_PORT ?? "5432"),
  database: process.env.DB_NAME ?? "wastewise_db",
  user: process.env.DB_USER ?? "postgres",
  password: process.env.DB_PASSWORD ?? "",
});

async function seed() {
  console.log("🌱 WasteWise Database Seeder");
  console.log(`📡 Connecting to ${process.env.DB_HOST ?? "localhost"}:${process.env.DB_PORT ?? "5432"}/${process.env.DB_NAME ?? "wastewise_db"}...`);

  try {
    await client.connect();
    console.log("✓ Connected\n");

    // Run schema
    console.log("📋 Applying schema...");
    const schema = readFileSync(join(__dirname, "../backend/database/schema.sql"), "utf8");
    await client.query(schema);
    console.log("✓ Schema applied\n");

    // Run seed
    console.log("🌱 Seeding demo data...");
    const seed = readFileSync(join(__dirname, "../backend/database/seed.sql"), "utf8");
    await client.query(seed);
    console.log("✓ Seed data inserted\n");

    console.log("🎉 Database ready!\n");
    console.log("Demo accounts:");
    console.log("  citizen@wastewise.city  / demo1234");
    console.log("  authority@wastewise.city / demo1234");
    console.log("  fleet@wastewise.city    / demo1234");
    console.log("  admin@wastewise.city    / demo1234\n");

  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
