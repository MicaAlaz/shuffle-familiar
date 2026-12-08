import { fail } from '../../shared/errors.mjs';
let dbPoolPromise;
export async function database() { if (!process.env.DATABASE_URL)
    throw fail('PostgreSQL no configurado.', 503); if (!dbPoolPromise)
    dbPoolPromise = (async () => { const { Pool } = await import('pg'); const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4, connectionTimeoutMillis: 5000, statement_timeout: 8000 }); pool.on('error', () => console.warn('[shuffle-db] conexión interrumpida')); try {
        await pool.query('CREATE TABLE IF NOT EXISTS shuffle_preferences (account TEXT PRIMARY KEY, data JSONB NOT NULL, revision INTEGER NOT NULL DEFAULT 1, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())');
        return pool;
    }
    catch {
        await pool.end().catch(() => { });
        throw Error('No se pudo inicializar PostgreSQL.');
    } })().catch(e => { dbPoolPromise = null; throw e; }); return dbPoolPromise; }
