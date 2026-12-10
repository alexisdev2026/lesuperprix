import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

/**
 * Pool dédié aux agents IA, connecté avec le rôle Postgres `agents_ia`
 * (lecture seule + agents.agent_actions). Voir setup.sql.
 * Requêtes paramétrées UNIQUEMENT ($1, $2…) — jamais de concaténation.
 */
declare global {
  // eslint-disable-next-line no-var
  var __agentsPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL_AGENTS;
  if (!connectionString) {
    throw new Error("DATABASE_URL_AGENTS manquante");
  }
  return new Pool({
    connectionString,
    max: 3,
    statement_timeout: 10_000,
    query_timeout: 12_000,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: connectionString.includes("sslmode=disable") ? undefined : { rejectUnauthorized: true },
  });
}

/** Un seul pool par processus (évite d'en recréer à chaque rechargement en dev). */
function getPool(): Pool {
  if (!globalThis.__agentsPool) globalThis.__agentsPool = createPool();
  return globalThis.__agentsPool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const res = await getPool().query<T>(text, params);
  return res.rows;
}

/** Exécute `fn` dans une transaction (COMMIT si succès, ROLLBACK sinon). */
export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
