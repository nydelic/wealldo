import type { Kysely } from 'kysely';
import type { DB } from '$shared/database/db';
import bcrypt from 'bcryptjs';

import { TEST_USERS } from '$shared/testing/mockUsers';

// replace `any` with your database interface.
export async function seed(db: Kysely<DB>): Promise<void> {
	const usersToInsert = await Promise.all(
		Object.values(TEST_USERS).map(async (u) => {
			const hash = await bcrypt.hash(u.password.trim(), 10);
			return {
				id: u.id,
				username: u.username,
				email: u.email,
				hash
			};
		})
	);

	await db.insertInto('user').values(usersToInsert).execute();
}
