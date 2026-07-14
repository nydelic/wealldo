import { validateToken } from '$shared/utils/auth';
import type { Cookies } from '@sveltejs/kit';
import { JWT_SECRET } from '$env/static/private';
import { db } from '$lib/database/db.server';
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

export async function validateCookieToken(cookies: Cookies) {
	const token = cookies.get('nydelic_token');

	const isLoggedIn =
		!!token &&
		(await validateToken(token, JWT_SECRET, db, (error) => {
			if (import.meta.env.DEV) {
				console.error('Invalid token in cookies', error);
			}
			// TODO: delete invalid cookie (cant clear here in a remote function)
		}));

	return isLoggedIn;
}

export async function generateAndPersistNewTokens(
	cookies: Cookies,
	headers: Headers,
	user: { id: string; username: string; email: string }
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

	const newSession = await db
		.insertInto('refresh_token')
		.values({
			user_id: user.id,
			token_hash: tokenHash,
			expires_at: refreshExpiresAt,
			device_info: userAgent
		})
		.returning('id')
		.executeTakeFirstOrThrow();

	cookies.set(AUTH_COOKIE_NAME, token, {
		httpOnly: true,
		path: AUTH_COOKIE_PATH,
		sameSite: 'strict',
		maxAge: AUTH_COOKIE_AGE_SECONDS,
		secure: true
	});

	cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
		httpOnly: true,
		path: REFRESH_COOKIE_PATH,
		sameSite: 'strict',
		maxAge: REFRESH_COOKIE_AGE_SECONDS,
		secure: true
	});

	return newSession.id;
}
