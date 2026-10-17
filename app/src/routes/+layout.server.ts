import { getRequestEvent } from '$app/server';
import { validateCookieToken } from '#lib/utils/auth.server.js';

export async function load() {
	const { cookies } = getRequestEvent();
	const loggedInUser = await validateCookieToken(cookies).catch((error) => {
		if (import.meta.env.DEV) {
			console.error('Error checking login status:', error);
		}
		return false as const;
	});

	if (loggedInUser) {
		return {
			user: loggedInUser
		};
	}
}
