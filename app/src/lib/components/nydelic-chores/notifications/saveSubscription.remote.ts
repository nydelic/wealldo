import { z } from 'zod';
import { error } from '@sveltejs/kit';
import { command, getRequestEvent } from '$app/server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { saveNotificationSubscription } from './saveNotificationSubscription.server';
import { db } from '$lib/database/db.server';

export const clearAllPushSubscriptions = command(async () => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, { message: 'unauthorized' });
	}

	try {
		await db.deleteFrom('user_push_subscription').where('user_id', '=', isLoggedIn.id).execute();

		return { success: true };
	} catch (e) {
		console.error('Failed to clear push subscriptions:', e);
		error(500, { message: 'failed-to-clear-subscriptions' });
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

		// Restructure the flat form inputs back into the structured object web-push expects
		const subscriptionPayload = {
			endpoint,
			keys: {
				p256dh,
				auth
			}
		};

		try {
			await saveNotificationSubscription(isLoggedIn.id, subscriptionPayload);
			return { success: true };
		} catch (e) {
			console.error('Failed to save push subscription via form remote action:', e);
			error(500, { message: 'failed-to-save-subscription' });
		}
	}
);
