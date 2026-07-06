import { Kysely } from 'kysely';
import { createDialect } from './createDialect';
import type { DB } from './db';

export const createDb = (connectionString: string) =>
	new Kysely<DB>({
		dialect: createDialect(connectionString)
	});

export type DBClient = ReturnType<typeof createDb>;
