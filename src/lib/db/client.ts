import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:5432/postgres';

// Prevent multiple instances during hot reload in development
const globalForDb = globalThis as unknown as {
  connection: postgres.Sql | undefined;
};
const connection = globalForDb.connection ?? postgres(connectionString, { prepare: false, ssl: 'require' });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.connection = connection;
}

export const db = drizzle(connection, { schema });
export type Database = typeof db;
