import pg from 'pg';

const { Pool } = pg;

let pool: pg.Pool;

declare global {
  var __db: pg.Pool | undefined;
}

// This is needed because in development we don't want to restart
// the server with every change, but we want to make sure we don't
// create a new connection to the DB with every change either.
if (process.env.NODE_ENV === 'production') {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
} else {
  if (!global.__db) {
    global.__db = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }
  pool = global.__db;
}

export { pool };

export async function query<T = any>(text: string, params?: any[]): Promise<pg.QueryResult<T>> {
  const start = Date.now();
  const res = await pool.query<T>(text, params);
  const duration = Date.now() - start;
  console.log('executed query', { text, duration, rows: res.rowCount });
  return res;
}

export async function getClient(): Promise<pg.PoolClient> {
  return await pool.connect();
}
