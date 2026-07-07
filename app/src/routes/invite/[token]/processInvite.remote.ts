import { query, getRequestEvent } from '$app/server';
import { db } from '$lib/database/db.server';
import { validateCookieToken } from '$lib/utils/auth.server';
import { redirect } from '@sveltejs/kit';
import { z } from 'zod';

export const processInvite = query(z.object({ token: z.string() }), async ({ token }) => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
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
});
