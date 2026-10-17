import { db } from '#lib/database/db.server.js';
import crypto from 'crypto';
import { form, getRequestEvent } from '$app/server';
import { z } from 'zod';
import { sendPasswordResetEmail } from '#lib/server/mailer.js';
import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import validator from 'validator';

export const requestReset = form(
	z.object({
		email: z.string().email('Please enter a valid email address')
	}),
	async ({ email }) => {
		const { url } = getRequestEvent();

		const normalizedEmail = (validator.normalizeEmail(email) || email) as string;

		const user = await db
			.selectFrom('user')
			.select(['id', 'email'])
			.where('email', '=', normalizedEmail)
			.executeTakeFirst();

		if (user) {
			const token = crypto.randomBytes(32).toString('hex');
			const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

			await db
				.insertInto('password_reset')
				.values({
					user_id: user.id,
					token,
					expires_at: expiresAt
				})
				.execute();

			const resetLink = `${url.origin}/reset-password/confirm?token=${token}`;
			await sendPasswordResetEmail(user.email, resetLink);
		}

		// We return successfully regardless of if the user was found to prevent email enumeration
		redirect(303, resolve('reset-password?success=true'));
	}
);
