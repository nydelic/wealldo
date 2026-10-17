import { form, getRequestEvent } from '$app/server';
import {
	AUTH_COOKIE_NAME,
	AUTH_COOKIE_PATH,
	REFRESH_COOKIE_NAME,
	REFRESH_COOKIE_PATH
} from '#lib/utils/auth.constants.js';
import { redirect } from '@sveltejs/kit';
import { db } from '#lib/database/db.server.js';
import crypto from 'node:crypto';

export const logout = form(async () => {
	const { cookies } = getRequestEvent();
	const refreshToken = cookies.get(REFRESH_COOKIE_NAME);

	if (refreshToken) {
		const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
		await db.deleteFrom('refresh_token').where('token_hash', '=', tokenHash).execute();
	}

	cookies.delete(AUTH_COOKIE_NAME, { path: AUTH_COOKIE_PATH });
	cookies.delete(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });

	redirect(303, '/login');
});
