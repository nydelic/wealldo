import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

function requiredAtRuntime(name: string) {
	return (input: string | undefined): string => {
		if (input && input.length > 0) return input;
		if (building) return '';
		throw new Error(`${name} is required`);
	};
}

export const variables = defineEnvVars({
	JWT_SECRET: { schema: requiredAtRuntime('JWT_SECRET') },
	ADMIN_PASSWORD: { schema: (input) => input ?? '' },
	PUBLIC_VAPID_KEY: {
		public: true,
		schema: (input) => (input && input.length > 0 ? input : 'disabled')
	},
	SMTP_HOST: { schema: (input) => input ?? '' },
	SMTP_PORT: { schema: (input) => input ?? '' },
	SMTP_USER: { schema: (input) => input ?? '' },
	SMTP_PASS: { schema: (input) => input ?? '' },
	SMTP_FROM: { schema: (input) => input ?? '' },
	DATABASE_URL: { schema: requiredAtRuntime('DATABASE_URL') },
	PUBLIC_NUFS_SOCKET_URL: {
		public: true,
		schema: (input) => input ?? ''
	},
	PUBLIC_APP_URL: { public: true, schema: (input) => input ?? '' },
	PUBLIC_UMAMI_SCRIPT_URL: { public: true, schema: (input) => input ?? '' },
	PUBLIC_UMAMI_WEBSITE_ID: { public: true, schema: (input) => input ?? '' },
	PUBLIC_LEGAL_ENTITY: { public: true, schema: (input) => input ?? '' },
	PUBLIC_LEGAL_ADDRESS: { public: true, schema: (input) => input ?? '' },
	PUBLIC_LEGAL_EMAIL: { public: true, schema: (input) => input ?? '' },
	PUBLIC_LEGAL_JURISDICTION: { public: true, schema: (input) => input ?? '' }
});
