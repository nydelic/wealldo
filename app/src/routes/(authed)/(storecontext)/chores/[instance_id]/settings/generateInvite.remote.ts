import { form, getRequestEvent } from '$app/server';
import { db } from '#lib/database/db.server.js';
import { validateCookieToken } from '#lib/utils/auth.server.js';
import { error } from '@sveltejs/kit';
import { z } from 'zod';
import crypto from 'crypto';

export const generateInvite = form(
	z.object({
		storeId: z.string().min(1)
	}),
	async ({ storeId }) => {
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
			const token = crypto.randomBytes(4).toString('hex').toUpperCase();
			const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;

			await db
				.updateTable('wealldo-project')
				.set({
					invite_token: token,
					invite_expires_at: BigInt(expiresAt)
				})
				.where('id', '=', storeId)
				.execute();

			return { success: true, token };
		} catch (err) {
			console.error('Failed to generate invite', err);
			error(500, { message: 'Failed to generate invite' });
		}
	}
);
