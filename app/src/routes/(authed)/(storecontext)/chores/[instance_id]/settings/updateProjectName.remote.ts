import { form, getRequestEvent } from '$app/server';
import { db } from '#lib/database/db.server.js';
import { validateCookieToken } from '#lib/utils/auth.server.js';
import { error } from '@sveltejs/kit';
import { z } from 'zod';

export const updateProjectName = form(
	z.object({
		storeId: z.string().min(1),
		projectName: z.string().min(1).max(100)
	}),
	async ({ storeId, projectName }) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, { message: 'not-authenticated' });
		}

		// check if user is actually part of the store
		const userStore = await db
			.selectFrom('user_store')
			.where('user_id', '=', isLoggedIn.id)
			.where('store_id', '=', storeId)
			.executeTakeFirst();

		if (!userStore) {
			error(403, { message: 'forbidden' });
		}

		try {
			await db
				.updateTable('wealldo-project')
				.set({
					name: projectName
				})
				.where('id', '=', storeId)
				.execute();

			return { success: true };
		} catch (err) {
			console.error('Failed to update project name', err);
			error(500, { message: 'Failed to update project name' });
		}
	}
);
