import { form, getRequestEvent, query } from '$app/server';
import { db } from '$lib/database/db.server';
import { JWT_SECRET } from '$env/static/private';
import { error, redirect } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';
import { resolve } from '$app/paths';

export const getAdminStats = query(async () => {
	const { cookies } = getRequestEvent();
	const adminToken = cookies.get('wealldo_admin_token');

	if (!adminToken) {
		error(401, { message: 'not-authenticated' });
	}

	try {
		const decoded = jwt.verify(adminToken, JWT_SECRET) as { admin?: boolean };
		if (!decoded.admin) {
			error(401, { message: 'not-authenticated' });
		}
	} catch {
		error(401, { message: 'not-authenticated' });
	}

	const usersCount = await db
		.selectFrom('user')
		.select((eb) => eb.fn.count('id').as('count'))
		.executeTakeFirst();

	const storesCount = await db
		.selectFrom('wealldo-project')
		.select((eb) => eb.fn.count('id').as('count'))
		.executeTakeFirst();

	return {
		users: Number(usersCount?.count || 0),
		stores: Number(storesCount?.count || 0)
	};
});

export const adminLogout = form(async () => {
	const { cookies } = getRequestEvent();
	cookies.delete('wealldo_admin_token', {
		path: '/',
		secure: import.meta.env.DEV ? false : true
	});

	redirect(303, resolve('/admin/login'));
});
