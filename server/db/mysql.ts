// server/db/mysql.ts
import mysql, { Pool, PoolOptions } from "mysql2/promise";

// Default values (for XAMPP setup)
const {
  MYSQL_HOST = "127.0.0.1",
  MYSQL_PORT = "3306",
  MYSQL_USER = "root",
  MYSQL_PASSWORD = "",
  MYSQL_DATABASE = "jjmobile",
} = process.env;

let pool: Pool;

/**
 * Creates and initializes a MySQL connection pool
 */
export async function initPool(): Promise<Pool> {
  if (pool) return pool;

  const config: PoolOptions = {
    host: MYSQL_HOST,
    port: Number(MYSQL_PORT),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    connectionLimit: 10,
    waitForConnections: true,
    multipleStatements: false,
  };

  try {
    pool = mysql.createPool(config);
    const conn = await pool.getConnection();
    await conn.query("SELECT 1");
    conn.release();

    console.log("✅ MySQL connected successfully");
    return pool;
  } catch (err: any) {
    console.error("❌ Failed to connect to MySQL:", err.message);
    throw err;
  }
}

/**
 * Ensures the products table exists (creates if missing)
 */
export async function ensureSchema() {
  const db = await initPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS products (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL,
      brand VARCHAR(100) NOT NULL,
      price INT NOT NULL,
      original_price INT NOT NULL,
      image TEXT NOT NULL,
      rating FLOAT DEFAULT 0,
      reviews INT DEFAULT 0,
      features TEXT,
      discount INT DEFAULT 0,
      category VARCHAR(50) NOT NULL,
      stock INT DEFAULT 0,
      is_custom TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("✅ Table 'products' ensured.");
}

/**
 * Simple health check
 */
export async function healthCheck(): Promise<{ ok: boolean; error?: string }> {
  try {
    const db = await initPool();
    await db.query("SELECT 1");
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e.message };
  }
}

export { pool };
