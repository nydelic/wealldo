import { validateToken } from '$shared/utils/auth';
import type { Cookies } from '@sveltejs/kit';
import { JWT_SECRET } from '$env/static/private';
import { db } from '$lib/database/db.server';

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
