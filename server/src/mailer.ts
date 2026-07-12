import nodemailer from 'nodemailer';

// Use Ethereal for testing, or environment variables in production
export const transporter = nodemailer.createTransport({
	host: import.meta.env.VITE_SMTP_HOST || 'smtp.ethereal.email',
	port: Number(import.meta.env.VITE_SMTP_PORT) || 587,
	auth: {
		user: import.meta.env.VITE_SMTP_USER || 'test@ethereal.email',
		pass: import.meta.env.VITE_SMTP_PASS || 'pass123'
	}
});

export const sendPasswordResetEmail = async (email: string, resetLink: string) => {
	const mailOptions = {
		from: '"Nydelic" <noreply@nydelic.com>',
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
