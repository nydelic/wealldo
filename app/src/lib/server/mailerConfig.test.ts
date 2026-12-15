import { describe, expect, it } from 'vitest';
import { resolveSmtpConfig } from './mailerConfig';

describe('resolveSmtpConfig', () => {
	it('uses local Mailpit defaults when no SMTP env vars are set', () => {
		const config = resolveSmtpConfig({});

		expect(config).toEqual({
			transportOptions: {
				host: 'localhost',
				port: 1025,
				secure: false
			},
			fromAddress: '"Wealldo" <noreply@wealldo.local>'
		});
	});

	it('enables implicit TLS on port 465 and keeps secure false on port 587', () => {
		const smtps = resolveSmtpConfig({ host: 'smtp.example.com', port: '465' });
		const starttls = resolveSmtpConfig({ host: 'smtp.example.com', port: '587' });

		expect(smtps.transportOptions.port).toBe(465);
		expect(smtps.transportOptions.secure).toBe(true);
		expect(starttls.transportOptions.port).toBe(587);
		expect(starttls.transportOptions.secure).toBe(false);
	});

	it('formats bare SMTP_FROM addresses and preserves display-name formatted values', () => {
		const bare = resolveSmtpConfig({ from: 'noreply@example.com' });
		const formatted = resolveSmtpConfig({ from: '"Household App" <hello@example.com>' });

		expect(bare.fromAddress).toBe('"Wealldo" <noreply@example.com>');
		expect(formatted.fromAddress).toBe('"Household App" <hello@example.com>');
	});

	it('does not use non-email SMTP_USER values as the From address when SMTP_FROM is unset', () => {
		const sesConfig = resolveSmtpConfig({
			host: 'email-smtp.eu-central-1.amazonaws.com',
			port: '587',
			user: 'AKIAIOSFODNN7EXAMPLE',
			pass: 'smtp-secret'
		});
		const explicitFromConfig = resolveSmtpConfig({
			host: 'smtp.resend.com',
			port: '465',
			user: 'resend',
			pass: 're_secret',
			from: 'noreply@wealldo.example.com'
		});
		const emailUserConfig = resolveSmtpConfig({
			user: 'mailer@example.com',
			pass: 'pw'
		});

		expect(sesConfig.transportOptions.auth).toEqual({
			user: 'AKIAIOSFODNN7EXAMPLE',
			pass: 'smtp-secret'
		});
		expect(sesConfig.fromAddress).toBe('"Wealldo" <noreply@wealldo.local>');
		expect(explicitFromConfig.fromAddress).toBe('"Wealldo" <noreply@wealldo.example.com>');
		expect(emailUserConfig.fromAddress).toBe('"Wealldo" <mailer@example.com>');
	});
});
