import { validateCookieToken } from '$lib/utils/auth.server';
import { db } from '$lib/database/db.server';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '$env/static/private';
import {
	AUTH_COOKIE_AGE_SECONDS,
	AUTH_COOKIE_NAME,
	AUTH_COOKIE_PATH,
	REFRESH_COOKIE_AGE_SECONDS,
	REFRESH_COOKIE_NAME,
	REFRESH_COOKIE_PATH
} from '$lib/utils/auth.constants';
import type { Handle } from '@sveltejs/kit';

function logIfDev(type: 'error' | 'info', message: string, ...optionalParams: unknown[]) {
	if (import.meta.env.DEV) {
		if (type === 'error') {
			console.error(message, ...optionalParams);
		} else {
			console.info(message, ...optionalParams);
		}
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	const { cookies } = event;
	const loggedInUser = await validateCookieToken(cookies).catch((error) => {
		logIfDev('error', 'Error checking login status:', error);
		return false as const;
	});

	if (!loggedInUser) {
		logIfDev('info', 'No valid auth token found, checking for refresh token...');
		// Try refresh token
		const refreshToken = cookies.get(REFRESH_COOKIE_NAME);
		if (refreshToken) {
			logIfDev('info', 'Still has refresh token, checking if valid...');
			const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
			const dbToken = await db
				.selectFrom('refresh_token')
				.selectAll()
				.where('token_hash', '=', tokenHash)
				.executeTakeFirst();

			if (dbToken && new Date() <= new Date(dbToken.expires_at)) {
				logIfDev('info', 'Refresh token found and valid, rotating token and logging in user...');
				const user = await db
					.selectFrom('user')
					.selectAll()
					.where('id', '=', dbToken.user_id)
					.executeTakeFirst();

				if (user) {
					// Token rotation
					const newRefreshToken = crypto.randomBytes(32).toString('hex');
					const newTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
					const newExpiresAt = new Date(Date.now() + REFRESH_COOKIE_AGE_SECONDS * 1000);

					await db
						.updateTable('refresh_token')
						.set({ token_hash: newTokenHash, expires_at: newExpiresAt })
						.where('id', '=', dbToken.id)
						.execute();

					const newJwt = jwt.sign(
						{
							id: user.id,
							username: user.username,
							email: user.email
						},
						JWT_SECRET,
						{ expiresIn: AUTH_COOKIE_AGE_SECONDS }
					);

					cookies.set(AUTH_COOKIE_NAME, newJwt, {
						httpOnly: true,
						path: AUTH_COOKIE_PATH,
						sameSite: 'strict',
						maxAge: AUTH_COOKIE_AGE_SECONDS,
						secure: process.env.NODE_ENV !== 'development'
					});

					cookies.set(REFRESH_COOKIE_NAME, newRefreshToken, {
						httpOnly: true,
						path: REFRESH_COOKIE_PATH,
						sameSite: 'strict',
						maxAge: REFRESH_COOKIE_AGE_SECONDS,
						secure: process.env.NODE_ENV !== 'development'
					});
				} else {
					logIfDev('error', 'User not found for valid refresh token, clearing cookies...');
					cookies.delete(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
					cookies.delete(AUTH_COOKIE_NAME, { path: AUTH_COOKIE_PATH });
					await db.deleteFrom('refresh_token').where('id', '=', dbToken.id).execute();
				}
			} else {
				logIfDev('info', 'Refresh token invalid or expired, clearing cookies...');
				cookies.delete(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
				cookies.delete(AUTH_COOKIE_NAME, { path: AUTH_COOKIE_PATH });
				if (dbToken) {
					logIfDev('info', 'Deleting expired refresh token from database...');
					await db.deleteFrom('refresh_token').where('id', '=', dbToken.id).execute();
				}
			}
		}
	}

	return await resolve(event);
};
