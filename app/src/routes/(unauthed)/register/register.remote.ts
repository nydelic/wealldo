import bcrypt from 'bcryptjs';
import validator from 'validator';
import PasswordValidator from 'password-validator';
import { invalid, redirect } from '@sveltejs/kit';
import { db } from '$lib/database/db.server';
import { form } from '$app/server';
import { z } from 'zod';
import { resolve } from '$app/paths';

// Create a schema
const schema = new PasswordValidator();

// Add properties to it
schema
	.is()
	.min(8) // Minimum length 8
	.is()
	.max(100) // Maximum length 100
	.has()
	.uppercase() // Must have uppercase letters
	.has()
	.lowercase() // Must have lowercase letters
	.has()
	.digits() // Must have digits
	.has()
	.not()
	.spaces(); // Should not have spaces
// .is()
// .not()
// .oneOf(['Passw0rd', 'Password123']);

export const register = form(
	z.object({
		username: z.string().min(1),
		email: z.email(),
		password: z.string().min(1)
	}),
	async ({ username, email, password }, issue) => {
		if (!validator.isEmail(email)) {
			invalid(issue.email('Invalid email address'));
		}
		const emailNormalized = validator.normalizeEmail(email) as string;
		if (
			!validator.isWhitelisted(username.toLowerCase(), 'abcdefghijklmnopqrstuvwxyz1234567890_-')
		) {
			invalid(issue.username('Username contains invalid characters'));
		}

		const pwValidationMessages = schema.validate(password, { details: true });
		if (Array.isArray(pwValidationMessages) && pwValidationMessages.length) {
			invalid(
				issue.password(
					pwValidationMessages
						.map((result) => result.message.replace('The string', 'The password'))
						.join(', ')
				)
			);
		}

		// check uniqueness in SQL
		const existingEmail = await db
			.selectFrom('user')
			.select('id')
			.where('email', '=', emailNormalized)
			.executeTakeFirst();
		if (existingEmail) {
			invalid(issue.email('Email is already registered'));
		}

		const existingUsername = await db
			.selectFrom('user')
			.select('id')
			.where('username', '=', username)
			.executeTakeFirst();
		if (existingUsername) {
			invalid(issue.username('Username is already registered'));
		}

		const hash = await bcrypt.hash(password.trim(), 10);

		await db
			.insertInto('user')
			.values({
				username,
				email: emailNormalized,
				hash
			})
			.onConflict((oc) => oc.column('id').doNothing())
			.execute();

		redirect(303, resolve('/login'));
	}
);
