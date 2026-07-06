import { defineConfig } from 'kysely-ctl';
import { createDialect } from '$shared/database/createDialect';

if (!process.env.DATABASE_URL) {
	throw new Error('DATABASE_URL is not defined in environment variables');
}

export default defineConfig({
	dialect: createDialect(process.env.DATABASE_URL),
	migrations: {
		migrationFolder: 'migrations'
	},
	plugins: [],
	seeds: {
		seedFolder: 'seeds'
	}
});
