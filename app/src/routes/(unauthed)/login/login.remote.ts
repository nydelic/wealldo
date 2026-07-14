import bcrypt from 'bcryptjs';
import { db } from '$lib/database/db.server';
import validator from 'validator';
import { invalid, redirect } from '@sveltejs/kit';
import { form, getRequestEvent } from '$app/server';
import { z } from 'zod';

import { resolve } from '$app/paths';
import { generateAndPersistNewTokens, setAuthCookies } from '$lib/utils/auth.server';

export const login = form(
	z.object({
		usernameEmail: z.string().min(1, 'Username or email is required'),
		password: z.string().min(1, 'Password is required')
	}),
	async ({ usernameEmail, password }, issue) => {
		const { request, cookies } = getRequestEvent();
		const isEmail = validator.isEmail(usernameEmail);

		let foundUser;
		if (isEmail) {
			const normalized = (validator.normalizeEmail(usernameEmail) || usernameEmail) as string;
			foundUser = await db
				.selectFrom('user')
				.select(['id', 'hash', 'username', 'email'])
				.where('email', '=', normalized)
				.executeTakeFirst();
		} else {
			foundUser = await db
				.selectFrom('user')
				.select(['id', 'hash', 'username', 'email'])
				.where('username', '=', usernameEmail)
				.executeTakeFirst();
		}

		if (!foundUser) {
			invalid(issue.usernameEmail('User not found'));
		}

		const pwMatches = await bcrypt.compare(password, foundUser.hash);

		if (!pwMatches) {
			invalid(issue.password('Incorrect password'));
		}

		const { token, refreshToken } = await generateAndPersistNewTokens(request.headers, {
			id: foundUser.id,
			username: foundUser.username,
			email: foundUser.email
		});
		setAuthCookies(cookies, token, refreshToken);

		redirect(303, resolve('/'));
	}
);
