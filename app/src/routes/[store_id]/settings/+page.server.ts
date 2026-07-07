import { db } from '$lib/database/db.server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { error } from '@sveltejs/kit';

export async function load({ params, cookies }) {
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, { message: 'not-authenticated' });
	}

	const storeId = params.store_id;

	const store = await db
		.selectFrom('store')
		.select(['invite_token', 'invite_expires_at', 'name'])
		.where('id', '=', storeId)
		.executeTakeFirst();

	if (!store) {
		error(404, { message: 'not-found' });
	}

	return {
		inviteToken: store.invite_token,
		inviteExpiresAt: store.invite_expires_at ? Number(store.invite_expires_at) : null,
		projectName: store.name
	};
}
