import { createDb } from '$shared/database/createDb';
import { getServerEnv } from '$server/env';

const { databaseUrl } = getServerEnv();
if (!databaseUrl) {
	throw new Error('DATABASE_URL or VITE_DATABASE_URL must be defined');
}

export const db = createDb(databaseUrl);
