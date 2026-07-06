import { form, getRequestEvent } from '$app/server';
import { db } from '$lib/database/db.server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { error } from '@sveltejs/kit';
import { z } from 'zod';
import { generateStore } from '$shared/store/nydelic-chores/generators/generateStore';

export const createStore = form(
	z.object({
		name: z.string().min(1, 'Name is required').max(100, 'Name is too long')
	}),
	async ({ name }) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, { message: 'not-authenticated' });
		}

		try {
			const initialData = generateStore([{ userId: isLoggedIn.id }]);

			const newStore = await db
				.insertInto('store')
				.values({
					name,
					store_type_id: 'nydelic-chores',
					data: JSON.stringify(initialData)
				})
				.returning('id')
				.executeTakeFirstOrThrow();

			await db
				.insertInto('user_store')
				.values({
					user_id: isLoggedIn.id,
					store_id: newStore.id
				})
				.execute();

			return { success: true, storeId: newStore.id };
		} catch (err) {
			console.error('Failed to create store', err);
			error(500, { message: 'Failed to create store' });
		}
	}
);
