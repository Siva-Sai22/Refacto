import { Pool } from 'pg';

// Create a connection pool to PostgreSQL
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Test connection on startup
pool.on('connect', () => {
    console.log('[Database] Connected to PostgreSQL');
});

pool.on('error', (err) => {
    console.error('[Database] Unexpected error on idle client', err);
    process.exit(-1);
});

export default pool;

// Helper function to run queries
export async function query<T>(text: string, params?: unknown[]): Promise<T[]> {
    const result = await pool.query(text, params);
    return result.rows as T[];
}

// Helper function to run a single query expecting one result
export async function queryOne<T>(text: string, params?: unknown[]): Promise<T | null> {
    const result = await pool.query(text, params);
    return (result.rows[0] as T) || null;
}
