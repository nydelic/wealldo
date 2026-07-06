import { form, getRequestEvent } from '$app/server';
import { AUTH_COOKIE_NAME, AUTH_COOKIE_PATH } from '$lib/utils/auth.constants';
import { redirect } from '@sveltejs/kit';

export const logout = form(async () => {
	const { cookies } = getRequestEvent();
	cookies.delete(AUTH_COOKIE_NAME, { path: AUTH_COOKIE_PATH });

	redirect(303, '/login');
});
