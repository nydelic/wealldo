import bcrypt from 'bcryptjs';
import { db } from '$lib/database/db.server';
import validator from 'validator';
import jwt from 'jsonwebtoken';
import { invalid, redirect } from '@sveltejs/kit';
import { JWT_SECRET } from '$env/static/private';
import { form, getRequestEvent } from '$app/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import {
	AUTH_COOKIE_AGE_SECONDS,
	AUTH_COOKIE_NAME,
	AUTH_COOKIE_PATH,
	REFRESH_COOKIE_AGE_SECONDS,
	REFRESH_COOKIE_NAME,
	REFRESH_COOKIE_PATH
} from '$lib/utils/auth.constants';

import { resolve } from '$app/paths';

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

		const token = jwt.sign(
			{
				id: foundUser.id,
				username: foundUser.username,
				email: foundUser.email
			},
			JWT_SECRET,
			{ expiresIn: AUTH_COOKIE_AGE_SECONDS }
		);

		const refreshToken = crypto.randomBytes(32).toString('hex');
		const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
		const refreshExpiresAt = new Date(Date.now() + REFRESH_COOKIE_AGE_SECONDS * 1000);
		const userAgent = request.headers.get('user-agent') || 'Unknown Device';

		await db
			.insertInto('refresh_token')
			.values({
				user_id: foundUser.id,
				token_hash: tokenHash,
				expires_at: refreshExpiresAt,
				device_info: userAgent
			})
			.execute();

		cookies.set(AUTH_COOKIE_NAME, token, {
			httpOnly: true,
			path: AUTH_COOKIE_PATH,
			sameSite: 'strict',
			maxAge: AUTH_COOKIE_AGE_SECONDS,
			secure: process.env.NODE_ENV !== 'development'
		});

		cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
			httpOnly: true,
			path: REFRESH_COOKIE_PATH,
			sameSite: 'strict',
			maxAge: REFRESH_COOKIE_AGE_SECONDS,
			secure: process.env.NODE_ENV !== 'development'
		});

		redirect(303, resolve('/'));
	}
);
