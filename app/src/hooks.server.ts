import type { Handle } from '@sveltejs/kit/hooks';

import {
	generateAndPersistNewTokens,
	setAuthCookies,
	validateCookieToken
} from '#lib/utils/auth.server.js';
import { db } from '#lib/database/db.server.js';
import crypto from 'node:crypto';
import {
	AUTH_COOKIE_NAME,
	AUTH_COOKIE_PATH,
	REFRESH_COOKIE_NAME,
	REFRESH_COOKIE_PATH
} from '#lib/utils/auth.constants.js';

const refreshPromises = new Map<string, Promise<{ token: string; refreshToken: string } | null>>();

function logIfDev(type: 'error' | 'info', message: string, ...optionalParams: unknown[]) {
	if (import.meta.env.DEV) {
		const timeInSeconds = Math.floor(Date.now() / 1000);
		if (type === 'error') {
			console.error(timeInSeconds, message, ...optionalParams);
		} else {
			console.info(timeInSeconds, message, ...optionalParams);
		}
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	const { cookies } = event;
	// if (event.isRemoteRequest) {
	// 	logIfDev('info', 'Remote request detected.', event.request.url);
	// }

	// logIfDev('info', 'SECOND:', Math.floor(Date.now() / 1000), event.request.url);

	try {
		const loggedInUser = await validateCookieToken(cookies).catch((error) => {
			logIfDev('error', 'Error checking login status:', error);
			return false as const;
		});

		if (!loggedInUser) {
			// Try refresh token
			const refreshToken = cookies.get(REFRESH_COOKIE_NAME);
			if (refreshToken) {
				const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
				let currentRefreshPromise = refreshPromises.get(tokenHash);
				if (!currentRefreshPromise) {
					currentRefreshPromise = (async () => {
						const dbToken = await db
							.selectFrom('refresh_token')
							.selectAll()
							.where('token_hash', '=', tokenHash)
							.executeTakeFirst();

						if (dbToken && new Date() <= new Date(dbToken.expires_at)) {
							logIfDev(
								'info',
								'Refresh token found and valid, rotating token and logging in user...'
							);

							const user = await db
								.selectFrom('user')
								.selectAll()
								.where('id', '=', dbToken.user_id)
								.executeTakeFirst();

							if (user) {
								let resultTokens: { token: string; refreshToken: string } | null = null;
								await db.transaction().execute(async (trx) => {
									// Token rotation
									const {
										sessionId,
										token,
										refreshToken: newRefreshToken
									} = await generateAndPersistNewTokens(
										event.request.headers,
										{
											id: user.id,
											username: user.username,
											email: user.email
										},
										trx
									);

									// Transfer push subscriptions from old session to new session
									await trx
										.updateTable('user_push_subscription')
										.set({ session_id: sessionId })
										.where('session_id', '=', dbToken.id)
										.execute();

									// Clean up old refresh token after successful rotation
									await trx.deleteFrom('refresh_token').where('id', '=', dbToken.id).execute();

									resultTokens = { token, refreshToken: newRefreshToken };
								});
								return resultTokens;
							} else {
								logIfDev('error', 'User not found for valid refresh token, clearing cookies...');
								return null;
							}
						} else {
							if (dbToken) {
								logIfDev(
									'info',
									'Deleting expired refresh token from database...',
									dbToken.expires_at
								);
							} else {
								logIfDev('info', 'No valid refresh token found in DB.');
							}
							return null;
						}
					})().finally(() => {
						refreshPromises.delete(tokenHash);
					});
					refreshPromises.set(tokenHash, currentRefreshPromise);
				} else {
					logIfDev('info', 'Refresh token check already in progress, waiting for result...');
				}

				const newTokens = await currentRefreshPromise;

				if (newTokens) {
					// Ensure all concurrent requests get the updated cookies
					setAuthCookies(
						cookies,
						newTokens.token,
						newTokens.refreshToken,
						event.url.protocol === 'https:'
					);
				} else {
					cookies.delete(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
					cookies.delete(AUTH_COOKIE_NAME, { path: AUTH_COOKIE_PATH });
				}
			} else {
				logIfDev('info', 'No refresh token found, user is not logged in.');
			}
		}
	} catch (error) {
		console.error('Unexpected error in handle hook:', error);
	}

	return await resolve(event);
};
