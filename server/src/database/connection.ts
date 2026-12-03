import mysql, { Pool } from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type DbEngine = 'mysql' | 'sqlite';

let mysqlPool: Pool | null = null;
let sqliteDb: any = null;
let activeEngine: DbEngine = 'sqlite';

export async function initDatabase(): Promise<{ engine: DbEngine }> {
  // 1. Try connecting to MySQL if explicitly enabled via USE_MYSQL=true
  if (config.db.host && config.db.user && process.env.USE_MYSQL === 'true') {
    const sslOptions = config.db.ssl
      ? { minVersion: 'TLSv1.2', rejectUnauthorized: config.db.sslRejectUnauthorized }
      : undefined;

    try {
      console.log(`[Database] Attempting to connect to MySQL on ${config.db.host}:${config.db.port} (SSL: ${config.db.ssl ? 'enabled' : 'disabled'})...`);

      // Attempt to ensure database exists (safe to skip on managed cloud MySQL like Aiven/TiDB where DB is pre-created)
      try {
        const bootstrapConn = await mysql.createConnection({
          host: config.db.host,
          port: config.db.port,
          user: config.db.user,
          password: config.db.password,
          ssl: sslOptions
        });
        await bootstrapConn.query(`CREATE DATABASE IF NOT EXISTS \`${config.db.database}\`;`);
        await bootstrapConn.end();
      } catch (createErr: any) {
        console.warn(`[Database] Skipping CREATE DATABASE check (${createErr?.message || createErr}). Connecting directly to '${config.db.database}'...`);
      }

      mysqlPool = mysql.createPool({
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
        database: config.db.database,
        ssl: sslOptions,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });

      // Test connection
      await mysqlPool.query('SELECT 1');
      activeEngine = 'mysql';
      console.log(`[Database] Successfully connected to MySQL database: ${config.db.database}`);

      await applySchema();
      return { engine: 'mysql' };
    } catch (err: any) {
      console.warn(`[Database] MySQL connection failed (${err?.message || err}). Falling back to Embedded Relational Engine...`);
    }
  }

  // 2. Initialize Embedded Relational Database (Built-in Node.js SQLite Engine, lazy-loaded)
  const { DatabaseSync } = await import('node:sqlite');
  const dataDir = path.resolve(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Use a separate temporary database during test executions to protect local application data
  const isTest = process.env.NODE_ENV === 'test' || process.env.AGRO_TEST_MODE === 'true';
  const defaultDbName = isTest ? 'agrohelper_test.sqlite' : 'agrohelper.sqlite';
  const dbFileName = process.env.SQLITE_DB_NAME || defaultDbName;
  const dbPath = process.env.SQLITE_DB_PATH || path.join(dataDir, dbFileName);

  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
  sqliteDb.exec('PRAGMA busy_timeout = 5000;');
  activeEngine = 'sqlite';
  console.log(`[Database] Initialized Embedded Relational Database Engine at: ${dbPath} (${isTest ? 'TEST ISOLATED' : 'APP LIVE'})`);

  await applySchema();
  return { engine: 'sqlite' };
}

export function closeDatabase(): void {
  if (sqliteDb) {
    try {
      sqliteDb.close();
    } catch {}
    sqliteDb = null;
  }
}

async function applySchema(): Promise<void> {
  let schemaPath = path.resolve(__dirname, 'schema.sql');
  if (!fs.existsSync(schemaPath)) {
    schemaPath = path.resolve(__dirname, '../../src/database/schema.sql');
  }
  if (!fs.existsSync(schemaPath)) {
    schemaPath = path.resolve(process.cwd(), 'src/database/schema.sql');
  }
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  // Strip line comments before splitting into statements
  const cleanSql = schemaSql.replace(/--.*$/gm, '');
  const statements = cleanSql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const stmt of statements) {
    try {
      if (activeEngine === 'mysql' && mysqlPool) {
        // MySQL 8 does not support `CREATE INDEX IF NOT EXISTS`, so normalize and ignore duplicate index errors
        const mysqlStmt = stmt.replace(/^CREATE\s+(UNIQUE\s+)?INDEX\s+IF\s+NOT\s+EXISTS\s+/i, 'CREATE $1INDEX ');
        await mysqlPool.query(mysqlStmt);
      } else if (sqliteDb) {
        sqliteDb.exec(stmt);
      }
    } catch (err: any) {
      // Ignore if table/index already exists
      const msg = err?.message || '';
      if (!msg.includes('already exists') && !msg.includes('Duplicate key name') && err?.errno !== 1061) {
        console.warn(`[Database Warning] Schema statement notice:`, msg || err);
      }
    }
  }

  // Safe non-destructive column additions for notifications
  try {
    if (activeEngine === 'mysql' && mysqlPool) {
      await mysqlPool.query('ALTER TABLE notifications ADD COLUMN user_id VARCHAR(64) NULL, ADD COLUMN link VARCHAR(255) NULL').catch(() => {});
    } else if (sqliteDb) {
      try { sqliteDb.exec('ALTER TABLE notifications ADD COLUMN user_id VARCHAR(64);'); } catch {}
      try { sqliteDb.exec('ALTER TABLE notifications ADD COLUMN link VARCHAR(255);'); } catch {}
    }
  } catch {}

  // Safe table creation for password_resets
  try {
    const pwdResetsTableSql = `
      CREATE TABLE IF NOT EXISTS password_resets (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        identifier VARCHAR(150) NOT NULL,
        code_hash VARCHAR(255) NOT NULL,
        reset_token_hash VARCHAR(255),
        attempts INT NOT NULL DEFAULT 0,
        max_attempts INT NOT NULL DEFAULT 5,
        expires_at DATETIME NOT NULL,
        resend_available_at DATETIME NOT NULL,
        is_verified INT NOT NULL DEFAULT 0,
        is_used INT NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `;
    if (activeEngine === 'mysql' && mysqlPool) {
      await mysqlPool.query(pwdResetsTableSql).catch(() => {});
      await mysqlPool.query('CREATE INDEX idx_pwd_reset_user ON password_resets(user_id)').catch(() => {});
      await mysqlPool.query('CREATE INDEX idx_pwd_reset_ident ON password_resets(identifier)').catch(() => {});
    } else if (sqliteDb) {
      sqliteDb.exec(pwdResetsTableSql);
      try { sqliteDb.exec('CREATE INDEX IF NOT EXISTS idx_pwd_reset_user ON password_resets(user_id);'); } catch {}
      try { sqliteDb.exec('CREATE INDEX IF NOT EXISTS idx_pwd_reset_ident ON password_resets(identifier);'); } catch {}
    }
  } catch (err: any) {
    console.warn('[Database] password_resets table check:', err?.message || err);
  }

  console.log(`[Database] Schema tables and relational indexes verified successfully.`);
}

export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  if (activeEngine === 'mysql' && mysqlPool) {
    const [rows] = await mysqlPool.execute(sql, params);
    return rows as T[];
  }

  if (sqliteDb) {
    const stmt = sqliteDb.prepare(sql);
    const rows = stmt.all(...params);
    return rows as T[];
  }

  throw new Error('Database not initialized');
}

export async function queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function execute(sql: string, params: any[] = []): Promise<{ affectedRows: number; insertId?: any }> {
  if (activeEngine === 'mysql' && mysqlPool) {
    const [result] = await mysqlPool.execute(sql, params);
    const res = result as any;
    return {
      affectedRows: res.affectedRows || 0,
      insertId: res.insertId
    };
  }

  if (sqliteDb) {
    const stmt = sqliteDb.prepare(sql);
    const result = stmt.run(...params);
    return {
      affectedRows: Number(result.changes || 0),
      insertId: result.lastInsertRowid
    };
  }

  throw new Error('Database not initialized');
}

export async function withTransaction<T>(fn: () => Promise<T>): Promise<T> {
  if (activeEngine === 'mysql' && mysqlPool) {
    const conn = await mysqlPool.getConnection();
    try {
      await conn.beginTransaction();
      const res = await fn();
      await conn.commit();
      return res;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  if (sqliteDb) {
    sqliteDb.exec('BEGIN TRANSACTION;');
    try {
      const res = await fn();
      sqliteDb.exec('COMMIT;');
      return res;
    } catch (err) {
      try {
        sqliteDb.exec('ROLLBACK;');
      } catch {}
      throw err;
    }
  }

  throw new Error('Database not initialized');
}

export function getActiveEngine(): DbEngine {
  return activeEngine;
}
