import bcrypt from 'bcryptjs';
import { db } from '$lib/database/db.server';
import { form } from '$app/server';
import { invalid, redirect } from '@sveltejs/kit';
import z from 'zod';
import { resolve } from '$app/paths';

export const confirmReset = form(
	z.object({
		token: z.string().min(1, 'Token is required'),
		newPassword: z.string().min(8, 'Password must be at least 8 characters')
	}),
	async ({ token, newPassword }, issue) => {
		const resetRecord = await db
			.selectFrom('password_reset')
			.select(['user_id', 'expires_at'])
			.where('token', '=', token)
			.executeTakeFirst();

		if (!resetRecord || resetRecord.expires_at < new Date()) {
			invalid(issue.token('Invalid or expired token. Please request a new reset link.'));
		}

		const hash = await bcrypt.hash(newPassword, 10);

		await db.transaction().execute(async (trx) => {
			await trx
				.updateTable('user')
				.set({ hash })
				.where('id', '=', resetRecord.user_id)
				.execute();

			await trx
				.deleteFrom('password_reset')
				.where('token', '=', token)
				.execute();
		});

		redirect(303, resolve('/reset-password/confirm?success=true'));
	}
);
