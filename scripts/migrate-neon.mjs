import { neon } from "@neondatabase/serverless";
import { readFile } from "node:fs/promises";

const connectionString = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("NEON_DATABASE_URL is required to apply PostgreSQL migrations.");
}

const sql = neon(connectionString);
const migrationUrl = new URL("../migrations/0001_auth.sql", import.meta.url);
const migration = await readFile(migrationUrl, "utf8");
const statements = migration.split(";").map((statement) => statement.trim()).filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}

console.log(`Applied ${statements.length} idempotent Neon PostgreSQL schema statements.`);
