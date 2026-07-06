import { getRequestEvent, query } from '$app/server';
import { db } from '$lib/database/db.server';
import { validateCookieToken } from '$lib/utils/auth.server';
import type { StoreTypeId } from '$shared/database/db';
import { error } from '@sveltejs/kit';
import { z } from 'zod';

export const getActiveStores = query(
	z
		.object({
			storeType: z.string().optional()
		})
		.optional(),
	async ({ storeType } = {}) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, { message: 'not-authenticated' });
		}

		try {
			const rows = await db
				.selectFrom('user_store')
				.where('user_id', '=', isLoggedIn.id)
				.innerJoin('store', 'user_store.store_id', 'store.id')
				.select(['user_id', 'store_id', 'store.store_type_id', 'store.name'])
				.$if(!!storeType, (qb) => qb.where('store.store_type_id', '=', storeType as StoreTypeId))
				.execute();

			const activeStores = rows.map((row) => ({
				storeId: row.store_id,
				storeTypeId: row.store_type_id,
				name: row.name
			}));

			return activeStores;
		} catch (err) {
			console.error(err);
			error(400, { message: 'failed to fetch active stores' });
		}
	}
);
