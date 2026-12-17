import { form, getRequestEvent } from '$app/server';
import { db } from '#lib/database/db.server.js';
import { validateCookieToken } from '#lib/utils/auth.server.js';
import { error, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { generateStore } from '$shared/store/wealldo-project/generators/generateStore';
import { normalizeTimeZone } from '$shared/utils/timezone';
import { getActiveStores } from './activeStores.remote';
import { resolve } from '$app/paths';

export const createStore = form(
	z.object({
		name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
		timezone: z.string().optional()
	}),
	async ({ name, timezone }) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, 'not-authenticated');
		}

		const initialData = generateStore([{ userId: isLoggedIn.id }], {
			timezone: normalizeTimeZone(timezone)
		});

		const newStore = await db
			.insertInto('wealldo-project')
			.values({
				name,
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
