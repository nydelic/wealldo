import { query, getRequestEvent } from '$app/server';
import { db } from '$lib/database/db.server';
import { z } from 'zod';
import { validateCookieToken } from '$lib/utils/auth.server';
import { error } from '@sveltejs/kit';

export const getNotifiableUsers = query(
	z.object({ storeId: z.string() }),
	async ({ storeId }) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, { message: 'unauthorized' });
		}

		// Verify the logged in user is part of the requested store
		const userStoreAccess = await db
			.selectFrom('user_store')
			.select('store_id')
			.where('user_id', '=', isLoggedIn.id)
			.where('store_id', '=', storeId)
			.executeTakeFirst();

		if (!userStoreAccess) {
			error(403, { message: 'forbidden' });
		}

		// Fetch all users in this store who have active push subscriptions
		const subscriptions = await db
			.selectFrom('user_push_subscription as ups')
			.innerJoin('user_store as us', 'us.user_id', 'ups.user_id')
			.select('ups.user_id')
			.where('us.store_id', '=', storeId)
			.distinct()
			.execute();

		return subscriptions.map((s) => s.user_id);
	}
);
