import { Pool } from 'pg';
import { PostgresDialect } from 'kysely';

export const createDialect = (connectionString: string) =>
	new PostgresDialect({
		pool: new Pool({
			connectionString,
			max: 10
		})
	});
