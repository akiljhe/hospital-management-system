import { Pool } from 'pg';

const globalForPg = globalThis;

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  const isLocalDb =
    !connectionString ||
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1');

  const useSsl =
    process.env.DATABASE_SSL === 'true' ||
    (process.env.NODE_ENV === 'production' &&
      !isLocalDb &&
      process.env.DATABASE_SSL !== 'false' &&
      !connectionString.includes('sslmode=disable'));

  return new Pool({
    connectionString,
    max: Number(process.env.PG_POOL_MAX) || 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
}

const pool = globalForPg.__hospitalPgPool || createPool();

if (process.env.NODE_ENV !== 'production') {
  globalForPg.__hospitalPgPool = pool;
}

export function query(text, params) {
  return pool.query(text, params);
}

export default pool;
