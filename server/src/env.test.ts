import { describe, expect, it } from 'vitest';
import { resolveServerEnv } from './env';

describe('resolveServerEnv', () => {
	it('falls back to unprefixed DATABASE_URL and JWT_SECRET with default host and port', () => {
		const env = resolveServerEnv({
			DATABASE_URL: 'postgresql://user:pass@db:5432/wealldo',
			JWT_SECRET: 'supersecret'
		});

		expect(env).toEqual({
			databaseUrl: 'postgresql://user:pass@db:5432/wealldo',
			jwtSecret: 'supersecret',
			host: '0.0.0.0',
			port: 3033,
			vapidContactEmail: undefined,
			vapidPublicKey: undefined,
			vapidPrivateKey: undefined
		});
	});

	it('prefers VITE_DATABASE_URL, VITE_JWT_SECRET, SERVER_HOST, and SERVER_PORT over fallbacks', () => {
		const env = resolveServerEnv(
			{
				VITE_DATABASE_URL: 'postgresql://vite-db',
				DATABASE_URL: 'postgresql://plain-db',
				VITE_JWT_SECRET: 'vite-secret',
				JWT_SECRET: 'plain-secret',
				SERVER_HOST: '127.0.0.1',
				VITE_HOST: 'localhost',
				SERVER_PORT: '4040',
				VITE_PORT: '3033'
			},
			{
				VITE_DATABASE_URL: 'postgresql://meta-db',
				VITE_JWT_SECRET: 'meta-secret',
				VITE_HOST: 'meta-host',
				VITE_PORT: '9999'
			}
		);

		expect(env.databaseUrl).toBe('postgresql://vite-db');
		expect(env.jwtSecret).toBe('vite-secret');
		expect(env.host).toBe('127.0.0.1');
		expect(env.port).toBe(4040);
	});

	it('falls back to viteEnv values when processEnv entries are unset or empty', () => {
		const env = resolveServerEnv(
			{
				DATABASE_URL: '',
				VITE_PORT: ''
			},
			{
				VITE_DATABASE_URL: 'postgresql://dotenv-db',
				VITE_JWT_SECRET: 'dotenv-secret',
				VITE_HOST: 'localhost',
				VITE_PORT: '3035',
				VITE_VAPID_CONTACT_EMAIL: 'dev@example.com',
				VITE_VAPID_PUBLIC_KEY: 'pub-key',
				VITE_VAPID_PRIVATE_KEY: 'priv-key'
			}
		);

		expect(env).toEqual({
			databaseUrl: 'postgresql://dotenv-db',
			jwtSecret: 'dotenv-secret',
			host: 'localhost',
			port: 3035,
			vapidContactEmail: 'dev@example.com',
			vapidPublicKey: 'pub-key',
			vapidPrivateKey: 'priv-key'
		});
	});

	it('treats PUBLIC_VAPID_KEY=disabled as undefined', () => {
		const env = resolveServerEnv({
			PUBLIC_VAPID_KEY: 'disabled',
			VAPID_CONTACT_EMAIL: 'admin@example.com',
			VAPID_PRIVATE_KEY: 'priv'
		});

		expect(env.vapidPublicKey).toBeUndefined();
		expect(env.vapidContactEmail).toBe('admin@example.com');
		expect(env.vapidPrivateKey).toBe('priv');
	});

	it('supports VAPID_* overrides ahead of PUBLIC_VAPID_KEY and VITE_VAPID_*', () => {
		const env = resolveServerEnv({
			VAPID_CONTACT_EMAIL: 'ops@example.com',
			VITE_VAPID_CONTACT_EMAIL: 'dev@example.com',
			VAPID_PUBLIC_KEY: 'real-pub',
			PUBLIC_VAPID_KEY: 'disabled',
			VAPID_PRIVATE_KEY: 'real-priv',
			VITE_VAPID_PRIVATE_KEY: 'dev-priv'
		});

		expect(env.vapidContactEmail).toBe('ops@example.com');
		expect(env.vapidPublicKey).toBe('real-pub');
		expect(env.vapidPrivateKey).toBe('real-priv');
	});

	it.each(['0', '-1', '65536', 'abc', '3.14'])('rejects invalid server port %s', (badPort) => {
		expect(() => resolveServerEnv({ SERVER_PORT: badPort })).toThrow(/Invalid server port/);
	});
});
