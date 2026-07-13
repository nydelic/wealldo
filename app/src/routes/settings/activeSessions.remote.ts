import { form, getRequestEvent, query } from '$app/server';
import { db } from '$lib/database/db.server';
import z from 'zod';
import { error } from '@sveltejs/kit';
import { validateCookieToken } from '$lib/utils/auth.server';

export const getSessions = query(async () => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, { message: 'not-authenticated' });
	}

	const sessions = await db
		.selectFrom('refresh_token')
		.select(['id', 'device_info', 'created_at', 'expires_at'])
		.where('user_id', '=', isLoggedIn.id)
		.orderBy('created_at', 'desc')
		.execute();

	return sessions;
});

export const revokeSession = form(
	z.object({
		sessionId: z.uuid()
	}),
	async ({ sessionId }) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, { message: 'not-authenticated' });
		}

		await db
			.deleteFrom('refresh_token')
			.where('id', '=', sessionId)
			.where('user_id', '=', isLoggedIn.id)
			.execute();
	}
);
