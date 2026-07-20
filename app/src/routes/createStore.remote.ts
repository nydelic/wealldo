import { form, getRequestEvent } from '$app/server';
import { db } from '$lib/database/db.server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { error, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { generateStore } from '$shared/store/wealldo-project/generators/generateStore';
import { getActiveStores } from './activeStores.remote';
import { resolve } from '$app/paths';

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

		const initialData = generateStore([{ userId: isLoggedIn.id }]);

		const newStore = await db
			.insertInto('store')
			.values({
				name,
				store_type_id: 'wealldo-project',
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

		void getActiveStores().refresh();

		redirect(
			303,
			resolve('/(authed)/(storecontext)/chores/[instance_id]', { instance_id: newStore.id })
		);
	}
);
