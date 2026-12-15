import nodemailer from 'nodemailer';
import { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } from '$app/env/private';
import { resolveSmtpConfig } from './mailerConfig';

const smtpConfig = resolveSmtpConfig({
	host: SMTP_HOST,
	port: SMTP_PORT,
	user: SMTP_USER,
	pass: SMTP_PASS,
	from: SMTP_FROM
});

// Use Mailpit for testing, or environment variables in production
export const transporter = nodemailer.createTransport(smtpConfig.transportOptions);

export const sendPasswordResetEmail = async (email: string, resetLink: string) => {
	const mailOptions = {
		from: smtpConfig.fromAddress,
		to: email,
		subject: 'Password Reset Request',
		text: `You requested a password reset. Click the following link to reset your password: ${resetLink}`,
		html: `<p>You requested a password reset.</p><p><a href="${resetLink}">Click here to reset your password</a>.</p>`
	};

	try {
		const info = await transporter.sendMail(mailOptions);
		console.log('Password reset email sent: %s', info.messageId);
	} catch (error) {
		console.error('Error sending password reset email:', error);
	}
};
