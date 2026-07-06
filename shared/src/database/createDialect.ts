import { Pool } from 'pg';
import { PostgresDialect, SqliteDialect } from 'kysely';
import Database from 'better-sqlite3';

export const createDialect = (connectionString: string) => {
	if (connectionString.startsWith('postgres://') || connectionString.startsWith('postgresql://')) {
		return new PostgresDialect({
			pool: new Pool({
				connectionString,
				max: 10
			})
		});
	} else {
		const filePath = connectionString.replace(/^sqlite:\/\//, '');
		return new SqliteDialect({
			database: new Database(filePath)
		});
	}
};
