import { validateToken } from '$shared/utils/auth';
import type { Cookies } from '@sveltejs/kit';
import { JWT_SECRET } from '$app/env/private';
import {
	AUTH_COOKIE_AGE_SECONDS,
	AUTH_COOKIE_NAME,
	AUTH_COOKIE_PATH,
	REFRESH_COOKIE_AGE_SECONDS,
	REFRESH_COOKIE_NAME,
	REFRESH_COOKIE_PATH
} from './auth.constants';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Kysely, Transaction } from 'kysely';
import type { DB } from '$shared/database/db';
import { db } from '#lib/database/db.server.js';

export async function validateCookieToken(cookies: Cookies) {
	const token = cookies.get('wealldo_token');

	const isLoggedIn =
		!!token &&
		(await validateToken(token, JWT_SECRET, db, (error) => {
			if (import.meta.env.DEV) {
				if (error instanceof jwt.TokenExpiredError) {
					console.info('Token expired, user is not logged in.');
				} else {
					console.error('Invalid token in cookies', error);
				}
			}
		}));

	return isLoggedIn;
}

export async function generateAndPersistNewTokens(
	headers: Headers,
	user: { id: string; username: string; email: string },
	trx: Transaction<DB> | Kysely<DB> = db
) {
	const token = jwt.sign(
		{
			id: user.id,
			username: user.username,
			email: user.email
		},
		JWT_SECRET,
		{ expiresIn: AUTH_COOKIE_AGE_SECONDS }
	);

	const refreshToken = crypto.randomBytes(32).toString('hex');
	const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
	const refreshExpiresAt = new Date(Date.now() + REFRESH_COOKIE_AGE_SECONDS * 1000);
	const userAgent = headers.get('user-agent') || 'Unknown Device';

	const newSession = await trx
		.insertInto('refresh_token')
		.values({
			user_id: user.id,
			token_hash: tokenHash,
			expires_at: refreshExpiresAt,
			device_info: userAgent
		})
		.returning('id')
		.executeTakeFirstOrThrow();

	return { sessionId: newSession.id, token, refreshToken };
}

export function setAuthCookies(cookies: Cookies, token: string, refreshToken: string) {
	cookies.set(AUTH_COOKIE_NAME, token, {
		httpOnly: true,
		path: AUTH_COOKIE_PATH,
		sameSite: 'strict',
		maxAge: AUTH_COOKIE_AGE_SECONDS,
		secure: import.meta.env.DEV ? false : true // otherwise safari wont work in dev
	});

	cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
		httpOnly: true,
		path: REFRESH_COOKIE_PATH,
		sameSite: 'strict',
		maxAge: REFRESH_COOKIE_AGE_SECONDS,
		secure: import.meta.env.DEV ? false : true // otherwise safari wont work in dev
	});
}
