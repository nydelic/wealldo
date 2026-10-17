import { form, getRequestEvent } from '$app/server';
import { z } from 'zod';
import { ADMIN_PASSWORD, JWT_SECRET } from '$app/env/private';
import { error, redirect } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';
import { resolve } from '$app/paths';

export const adminLogin = form(
	z.object({
		password: z.string().min(1, 'Password is required')
	}),
	async ({ password }) => {
		const { cookies } = getRequestEvent();

		if (!ADMIN_PASSWORD || password !== ADMIN_PASSWORD) {
			error(401, { message: 'Invalid password' });
		}

		const token = jwt.sign({ admin: true }, JWT_SECRET, { expiresIn: '24h' });

		cookies.set('wealldo_admin_token', token, {
			path: '/',
			httpOnly: true,
			sameSite: 'strict',
			secure: import.meta.env.DEV ? false : true,
			maxAge: 60 * 60 * 24
		});

		redirect(303, resolve('admin/dashboard'));
	}
);
