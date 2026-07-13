import { getRequestEvent, query } from '$app/server';
import { validateCookieToken } from '$lib/utils/auth.server';

export const getLoggedInUser = query(async () => {
	const { cookies } = getRequestEvent();
	const loggedInUser = await validateCookieToken(cookies);

	return loggedInUser;
});
