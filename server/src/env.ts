export type EnvMap = Record<string, string | undefined>;

export interface ViteServerEnv {
	VITE_DATABASE_URL?: string;
	VITE_JWT_SECRET?: string;
	VITE_HOST?: string;
	VITE_PORT?: string;
	VITE_VAPID_CONTACT_EMAIL?: string;
	VITE_VAPID_PUBLIC_KEY?: string;
	VITE_VAPID_PRIVATE_KEY?: string;
}

export interface ServerEnv {
	databaseUrl?: string;
	jwtSecret?: string;
	host: string;
	port: number;
	vapidContactEmail?: string;
	vapidPublicKey?: string;
	vapidPrivateKey?: string;
}

function pickNonEmpty(...values: Array<string | undefined>): string | undefined {
	for (const value of values) {
		if (typeof value === 'string' && value.length > 0) {
			return value;
		}
	}
	return undefined;
}

function asOptionalString(value: unknown): string | undefined {
	return typeof value === 'string' ? value : undefined;
}

/**
 * Resolves server runtime configuration from process environment variables with
 * optional Vite `import.meta.env` fallbacks for local `vite-node` development.
 */
export function resolveServerEnv(
	processEnv: EnvMap = process.env,
	viteEnv?: ViteServerEnv
): ServerEnv {
	const databaseUrl = pickNonEmpty(
		processEnv.VITE_DATABASE_URL,
		processEnv.DATABASE_URL,
		viteEnv?.VITE_DATABASE_URL
	);
	const jwtSecret = pickNonEmpty(
		processEnv.VITE_JWT_SECRET,
		processEnv.JWT_SECRET,
		viteEnv?.VITE_JWT_SECRET
	);
	const host =
		pickNonEmpty(processEnv.SERVER_HOST, processEnv.VITE_HOST, viteEnv?.VITE_HOST) ?? '0.0.0.0';
	const rawPort =
		pickNonEmpty(processEnv.SERVER_PORT, processEnv.VITE_PORT, viteEnv?.VITE_PORT) ?? '3033';

	const port = Number(rawPort);
	if (!/^\d+$/.test(rawPort) || !Number.isSafeInteger(port) || port < 1 || port > 65535) {
		throw new Error(`Invalid server port: "${rawPort}". Expected an integer between 1 and 65535.`);
	}

	const vapidContactEmail = pickNonEmpty(
		processEnv.VAPID_CONTACT_EMAIL,
		processEnv.VITE_VAPID_CONTACT_EMAIL,
		viteEnv?.VITE_VAPID_CONTACT_EMAIL
	);
	const rawVapidPublicKey = pickNonEmpty(
		processEnv.VAPID_PUBLIC_KEY,
		processEnv.PUBLIC_VAPID_KEY,
		processEnv.VITE_VAPID_PUBLIC_KEY,
		viteEnv?.VITE_VAPID_PUBLIC_KEY
	);
	const vapidPublicKey = rawVapidPublicKey === 'disabled' ? undefined : rawVapidPublicKey;
	const vapidPrivateKey = pickNonEmpty(
		processEnv.VAPID_PRIVATE_KEY,
		processEnv.VITE_VAPID_PRIVATE_KEY,
		viteEnv?.VITE_VAPID_PRIVATE_KEY
	);

	return {
		databaseUrl,
		jwtSecret,
		host,
		port,
		vapidContactEmail,
		vapidPublicKey,
		vapidPrivateKey
	};
}

/**
 * Reads the current server configuration from `process.env` and Vite's `import.meta.env`.
 */
export function getServerEnv(): ServerEnv {
	const metaEnv = typeof import.meta !== 'undefined' ? import.meta.env : undefined;
	return resolveServerEnv(process.env, {
		VITE_DATABASE_URL: asOptionalString(metaEnv?.VITE_DATABASE_URL),
		VITE_JWT_SECRET: asOptionalString(metaEnv?.VITE_JWT_SECRET),
		VITE_HOST: asOptionalString(metaEnv?.VITE_HOST),
		VITE_PORT: asOptionalString(metaEnv?.VITE_PORT),
		VITE_VAPID_CONTACT_EMAIL: asOptionalString(metaEnv?.VITE_VAPID_CONTACT_EMAIL),
		VITE_VAPID_PUBLIC_KEY: asOptionalString(metaEnv?.VITE_VAPID_PUBLIC_KEY),
		VITE_VAPID_PRIVATE_KEY: asOptionalString(metaEnv?.VITE_VAPID_PRIVATE_KEY)
	});
}
