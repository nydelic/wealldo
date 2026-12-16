import { form, getRequestEvent, query } from '$app/server';
import { db } from '#lib/database/db.server.js';
import { z } from 'zod';
import { error } from '@sveltejs/kit';
import { validateCookieToken } from '#lib/utils/auth.server.js';
import crypto from 'node:crypto';
import { REFRESH_COOKIE_NAME } from '#lib/utils/auth.constants.js';
import { refreshRotationCoordinator } from '#lib/server/refreshRotation.js';

export const getSessions = query(async () => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, 'not-authenticated');
	}

	const refreshToken = cookies.get(REFRESH_COOKIE_NAME);
	let currentHash = '';
	if (refreshToken) {
		currentHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
	}

	const sessions = await db
		.selectFrom('refresh_token')
		.select(['id', 'device_info', 'created_at', 'expires_at', 'token_hash'])
		.where('user_id', '=', isLoggedIn.id)
		.orderBy('created_at', 'desc')
		.execute();

	return sessions.map((s) => {
		const isCurrent = s.token_hash === currentHash;
		// oxlint-disable-next-line no-unused-vars
		const { token_hash, ...rest } = s;
		return { ...rest, isCurrent };
	});
});

export const revokeSession = form(
	z.object({
		sessionId: z.uuid()
	}),
	async ({ sessionId }) => {
		const { cookies } = getRequestEvent();
		const isLoggedIn = await validateCookieToken(cookies);

		if (!isLoggedIn) {
			error(401, 'not-authenticated');
		}

		await db
			.deleteFrom('refresh_token')
			.where('id', '=', sessionId)
			.where('user_id', '=', isLoggedIn.id)
			.execute();
		refreshRotationCoordinator.invalidateBySessionId(sessionId);
	}
);
