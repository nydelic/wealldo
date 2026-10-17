import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	JWT_SECRET: { static: true },
	ADMIN_PASSWORD: { schema: (input) => input ?? '' },
	PUBLIC_VAPID_KEY: { public: true, static: true },
	SMTP_HOST: { static: true },
	SMTP_PORT: { static: true },
	SMTP_USER: { static: true },
	SMTP_PASS: { static: true },
	DATABASE_URL: { static: true },
	PUBLIC_NUFS_SOCKET_URL: { public: true, static: true }
});
