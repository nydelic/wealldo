import { getRequestEvent, query } from '$app/server';
import { db } from '$lib/database/db.server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { error } from '@sveltejs/kit';
import { z } from 'zod';

export const getActiveStores = query(z.object({}).optional(), async () => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, { message: 'not-authenticated' });
	}

	try {
		const rows = await db
			.selectFrom('user_store')
			.where('user_id', '=', isLoggedIn.id)
			.innerJoin('wealldo-project', 'user_store.store_id', 'wealldo-project.id')
			.select(['user_id', 'store_id', 'wealldo-project.name'])
			.execute();

		const activeStores = rows.map((row) => ({
			storeId: row.store_id,
			storeTypeId: 'wealldo-project',
			name: row.name
		}));

		return activeStores;
	} catch (err) {
		console.error(err);
		error(400, { message: 'failed to fetch active stores' });
	}
});
