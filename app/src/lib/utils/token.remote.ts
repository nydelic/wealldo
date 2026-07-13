import { getRequestEvent, query } from '$app/server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { error } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '$env/static/private';

const SHORT_LIVED_TOKEN_EXPIRY_SECONDS = 15;

export const getShortLivedToken = query(async () => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);
	if (!isLoggedIn) {
		error(401, 'Unauthorized');
	}

	const jwtToken = jwt.sign(isLoggedIn, JWT_SECRET, {
		expiresIn: `${SHORT_LIVED_TOKEN_EXPIRY_SECONDS}s`
	});

	return { token: jwtToken, user: isLoggedIn };
});
