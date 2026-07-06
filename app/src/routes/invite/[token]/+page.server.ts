import { redirect } from '@sveltejs/kit';
import { db } from '$lib/database/db.server';
import { validateCookieToken } from '$lib/utils/auth.server';

export async function load({ params, cookies }) {
	const token = params.token;
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		// Store invite link so they can be redirected back after login? Or just let them figure it out.
		// A standard way is to redirect to login and then come back, but we can just redirect to login with a ?next param.
		throw redirect(302, `/login?next=/invite/${token}`);
	}

	const store = await db
		.selectFrom('store')
		.select(['id', 'invite_expires_at'])
		.where('invite_token', '=', token)
		.executeTakeFirst();

	if (!store) {
		throw redirect(302, '/?error=invalid-invite');
	}

	if (store.invite_expires_at && BigInt(store.invite_expires_at) < BigInt(Date.now())) {
		throw redirect(302, '/?error=expired-invite');
	}

	// Check if already joined
	const existing = await db
		.selectFrom('user_store')
		.where('user_id', '=', isLoggedIn.id)
		.where('store_id', '=', store.id)
		.executeTakeFirst();

	if (!existing) {
		await db
			.insertInto('user_store')
			.values({
				user_id: isLoggedIn.id,
				store_id: store.id
			})
			.execute();
	}

	throw redirect(302, `/${store.id}`);
}
