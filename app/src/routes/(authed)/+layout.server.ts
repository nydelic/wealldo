import { redirect } from '@sveltejs/kit';
import { db } from '#lib/database/db.server.js';
import crypto from 'node:crypto';
import { REFRESH_COOKIE_NAME } from '#lib/utils/auth.constants.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ parent, cookies }) => {
	const parentData = await parent();
	if (!parentData.user) {
		throw redirect(302, '/login');
	}

	let hasPushEnabledForSession = false;
	const refreshToken = cookies.get(REFRESH_COOKIE_NAME);
	if (refreshToken) {
		const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
		const sub = await db
			.selectFrom('refresh_token')
			.innerJoin('user_push_subscription', 'user_push_subscription.session_id', 'refresh_token.id')
			.select('user_push_subscription.id')
			.where('refresh_token.token_hash', '=', tokenHash)
			.executeTakeFirst();

		if (sub) {
			hasPushEnabledForSession = true;
		}
	}

	return {
		hasPushEnabledForSession
	};
};
