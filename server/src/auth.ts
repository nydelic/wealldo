import { Router } from 'express';
import { db } from './database/db';
import { sendPasswordResetEmail } from './mailer';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const router = Router();

router.post('/reset-password/request', async (req, res) => {
	const { email } = req.body;
	if (!email) {
		res.status(400).json({ error: 'Email is required' });
		return;
	}

	const user = await db
		.selectFrom('user')
		.select(['id', 'email'])
		.where('email', '=', email)
		.executeTakeFirst();

	if (user) {
		const token = crypto.randomBytes(32).toString('hex');
		const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

		await db.insertInto('password_reset')
			.values({
				user_id: user.id,
				token,
				expires_at: expiresAt
			})
			.execute();

		const resetLink = `http://${import.meta.env.VITE_HOST}:${import.meta.env.VITE_PORT}/reset-password?token=${token}`;
		await sendPasswordResetEmail(user.email, resetLink);
	}

	// Always return 200 to prevent email enumeration
	res.status(200).json({ message: 'If an account exists, a reset email was sent.' });
});

router.post('/reset-password/complete', async (req, res) => {
	const { token, newPassword } = req.body;

	if (!token || !newPassword) {
		res.status(400).json({ error: 'Token and new password are required' });
		return;
	}

	const resetRecord = await db
		.selectFrom('password_reset')
		.select(['user_id', 'expires_at'])
		.where('token', '=', token)
		.executeTakeFirst();

	if (!resetRecord || resetRecord.expires_at < new Date()) {
		res.status(400).json({ error: 'Invalid or expired token' });
		return;
	}

	const hash = await bcrypt.hash(newPassword, 10);

	await db.transaction().execute(async (trx) => {
		await trx.updateTable('user')
			.set({ hash })
			.where('id', '=', resetRecord.user_id)
			.execute();

		await trx.deleteFrom('password_reset')
			.where('token', '=', token)
			.execute();
	});

	res.status(200).json({ message: 'Password has been reset successfully.' });
});

export default router;
