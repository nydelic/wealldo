import { query, getRequestEvent } from '$app/server';
import { db } from '#lib/database/db.server.js';
import { isUserMemberOfStore } from '#lib/server/storeAccess.js';
import { validateCookieToken } from '#lib/utils/auth.server.js';
import { error } from '@sveltejs/kit';
import { z } from 'zod';

export const getSettings = query(z.object({ storeId: z.string() }), async ({ storeId }) => {
	const { cookies } = getRequestEvent();
	const isLoggedIn = await validateCookieToken(cookies);

	if (!isLoggedIn) {
		error(401, 'not-authenticated');
	}

	const isMember = await isUserMemberOfStore(db, isLoggedIn.id, storeId);
	if (!isMember) {
		error(403, 'forbidden');
	}

	const store = await db
		.selectFrom('wealldo-project')
		.select(['invite_token', 'invite_expires_at', 'name'])
		.where('id', '=', storeId)
		.executeTakeFirst();

	if (!store) {
		error(404, 'not-found');
	}

	return {
		inviteToken: store.invite_token,
		inviteExpiresAt: store.invite_expires_at ? Number(store.invite_expires_at) : null,
		projectName: store.name
	};
});
