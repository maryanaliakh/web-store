import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Pool } from "pg";
async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const connection = await pool.connect();
  try {
    await connection.query(await readFile(resolve("db/migrations/admin_modules.sql"), "utf8"));
    console.log("Admin modules migration applied.");
  } catch (error) {
    await connection.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
}
main().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
});
