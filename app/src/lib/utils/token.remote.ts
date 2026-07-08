import { getRequestEvent, query } from '$app/server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { error } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '$env/static/private';

export const getShortLivedToken = query(async () => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);
	if (!isLoggedIn) {
		error(401, 'Unauthorized');
	}

	const jwtToken = jwt.sign(isLoggedIn, JWT_SECRET, { expiresIn: '15s' });

	return { token: jwtToken, user: isLoggedIn };
});
