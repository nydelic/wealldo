import { query, getRequestEvent } from '$app/server';
import { db } from '#lib/database/db.server.js';
import { validateCookieToken } from '#lib/utils/auth.server.js';
import { error } from '@sveltejs/kit';
import { z } from 'zod';

export const getSettings = query(z.object({ storeId: z.string() }), async ({ storeId }) => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, { message: 'not-authenticated' });
	}

	const store = await db
		.selectFrom('wealldo-project')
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
});
