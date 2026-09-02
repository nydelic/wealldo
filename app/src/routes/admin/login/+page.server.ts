import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { JWT_SECRET } from '$env/static/private';
import jwt from 'jsonwebtoken';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies }) => {
	const adminToken = cookies.get('wealldo_admin_token');
	if (adminToken) {
		try {
			const decoded = jwt.verify(adminToken, JWT_SECRET) as { admin?: boolean };
			if (decoded.admin) {
				redirect(307, resolve('/admin/dashboard'));
			}
		} catch {
			// ignore invalid token
		}
	}
};
