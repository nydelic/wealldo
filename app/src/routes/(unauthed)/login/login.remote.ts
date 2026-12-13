import bcrypt from 'bcryptjs';
import { db } from '#lib/database/db.server.js';
import validator from 'validator';
import { invalid, redirect } from '@sveltejs/kit';
import { form, getRequestEvent } from '$app/server';
import { z } from 'zod';

import { resolve } from '$app/paths';
import { generateAndPersistNewTokens, setAuthCookies } from '#lib/utils/auth.server.js';

export const login = form(
	z.object({
		usernameEmail: z.string().min(1, 'Username or email is required'),
		password: z.string().min(1, 'Password is required'),
		pushEndpoint: z.string().optional(),
		pushP256dh: z.string().optional(),
		pushAuth: z.string().optional()
	}),
	async ({ usernameEmail, password, pushEndpoint, pushP256dh, pushAuth }, issue) => {
		const { request, cookies, url } = getRequestEvent();
		const isEmail = validator.isEmail(usernameEmail);

		let foundUser;
		if (isEmail) {
			const normalized = validator.normalizeEmail(usernameEmail) || usernameEmail;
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

		const { sessionId, token, refreshToken } = await generateAndPersistNewTokens(request.headers, {
			id: foundUser.id,
			username: foundUser.username,
			email: foundUser.email
		});
		setAuthCookies(cookies, token, refreshToken, url.protocol === 'https:');

		if (pushEndpoint && pushP256dh && pushAuth) {
			const subscriptionString = JSON.stringify({
				endpoint: pushEndpoint,
				keys: {
					p256dh: pushP256dh,
					auth: pushAuth
				}
			});
			await db
				.insertInto('user_push_subscription')
				.values({
					user_id: foundUser.id,
					session_id: sessionId,
					subscription_json: subscriptionString
				})
				.onConflict((oc) =>
					oc.constraint('user_subscription_unique').doUpdateSet({
						session_id: sessionId
					})
				)
				.execute();
		}

		redirect(303, resolve('/'));
	}
);
