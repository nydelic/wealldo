import { form, query } from '$app/server';
import { db } from '$lib/database/db.server';
import { getLoggedInUser } from '$lib/queries/user.remote';
import z from 'zod';
import { invalid } from '@sveltejs/kit';

export const getSessions = query(async () => {
	const user = await getLoggedInUser();
	if (!user) {
		return [];
	}

	const sessions = await db
		.selectFrom('refresh_token')
		.select(['id', 'device_info', 'created_at', 'expires_at'])
		.where('user_id', '=', user.id)
		.orderBy('created_at', 'desc')
		.execute();

	return sessions;
});

export const revokeSession = form(
	z.object({
		sessionId: z.uuid()
	}),
	async ({ sessionId }, issue) => {
		const user = await getLoggedInUser();
		if (!user) {
			return invalid(issue.sessionId('Not authenticated'));
		}

		await db
			.deleteFrom('refresh_token')
			.where('id', '=', sessionId)
			.where('user_id', '=', user.id)
			.execute();
	}
);
