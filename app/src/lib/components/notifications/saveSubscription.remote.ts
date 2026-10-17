import { z } from 'zod';
import { error } from '@sveltejs/kit';
import { command, getRequestEvent } from '$app/server';
import { validateCookieToken } from '#lib/utils/auth.server.js';
import { db } from '#lib/database/db.server.js';
import { REFRESH_COOKIE_NAME } from '#lib/utils/auth.constants.js';
import crypto from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';

async function getSessionIdFromCookies(cookies: Cookies): Promise<string | null> {
	const refreshToken = cookies.get(REFRESH_COOKIE_NAME);
	if (!refreshToken) return null;
	const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
	const tokenRecord = await db
		.selectFrom('refresh_token')
		.select('id')
		.where('token_hash', '=', tokenHash)
		.executeTakeFirst();
	return tokenRecord?.id || null;
}

export const unsubscribePushSubscription = command(async () => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, { message: 'unauthorized' });
	}

	const sessionId = await getSessionIdFromCookies(cookies);
	if (!sessionId) {
		error(400, { message: 'no-active-session' });
	}

	try {
		await db.deleteFrom('user_push_subscription').where('session_id', '=', sessionId).execute();
		return { success: true };
	} catch (e) {
		console.error('Failed to clear push subscription for session:', e);
		error(500, { message: 'failed-to-clear-subscription' });
	}
});

export const savePushSubscription = command(
	z.object({
		endpoint: z.url().min(1, 'Browser endpoint URL is missing'),
		p256dh: z.string().min(1, 'Browser encryption key is missing'),
		auth: z.string().min(1, 'Authentication token is missing')
	}),
	async ({ endpoint, p256dh, auth }) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, { message: 'unauthorized' });
		}

		const sessionId = await getSessionIdFromCookies(cookies);
		if (!sessionId) {
			error(400, { message: 'no-active-session' });
		}

		const subscriptionString = JSON.stringify({
			endpoint,
			keys: {
				p256dh,
				auth
			}
		});

		try {
			await db
				.insertInto('user_push_subscription')
				.values({
					user_id: isLoggedIn.id,
					session_id: sessionId,
					subscription_json: subscriptionString
				})
				.onConflict((oc) =>
					oc.constraint('user_subscription_unique').doUpdateSet({
						session_id: sessionId
					})
				)
				.execute();
			return { success: true };
		} catch (e) {
			console.error('Failed to save push subscription via form remote action:', e);
			error(500, { message: 'failed-to-save-subscription' });
		}
	}
);
