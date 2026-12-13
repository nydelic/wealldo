import net from 'node:net';
import { describe, expect, it, vi } from 'vitest';
import {
	buildChildEnv,
	probeTcpPort,
	readDotEnvFile,
	resolveE2eEnv,
	shouldOpenHtmlReport
} from '../../../tests/e2eEnv';

describe('e2eEnv', () => {
	it('prefers explicit baseEnv (CI) over dotEnv and skips port probing', () => {
		const isPortReachable = vi.fn(() => false);
		const result = resolveE2eEnv({
			baseEnv: {
				DATABASE_URL: 'postgresql://postgres-e2e:postgres-e2e@db:5432/postgres-e2e',
				JWT_SECRET: 'ci-jwt',
				ADMIN_PASSWORD: 'ci-admin',
				PUBLIC_NUFS_SOCKET_URL: 'http://localhost:3033',
				PUBLIC_VAPID_KEY: 'disabled',
				SMTP_HOST: 'mailpit',
				SMTP_PORT: '1025',
				SMTP_USER: '',
				SMTP_PASS: '',
				MAILPIT_API_URL: 'http://mailpit:8025'
			},
			dotEnv: {
				DATABASE_URL: 'postgresql://dotenv:dotenv@localhost:5433/dotenv',
				JWT_SECRET: 'dotenv-jwt',
				ADMIN_PASSWORD: 'dotenv-admin',
				SMTP_HOST: 'dotenv-smtp',
				SMTP_USER: 'dotenv-user',
				SMTP_PASS: 'dotenv-pass'
			},
			isPortReachable
		});

		expect(isPortReachable).not.toHaveBeenCalled();
		expect(result.detectedDbSource).toBe('env');
		expect(result.detectedMailpitSource).toBe('env');
		expect(result.appEnv.DATABASE_URL).toBe(
			'postgresql://postgres-e2e:postgres-e2e@db:5432/postgres-e2e'
		);
		expect(result.appEnv.SMTP_HOST).toBe('mailpit');
		expect(result.appEnv.SMTP_USER).toBe('');
		expect(result.appEnv.SMTP_PASS).toBe('');
		expect(result.serverEnv.VITE_DATABASE_URL).toBe(
			'postgresql://postgres-e2e:postgres-e2e@db:5432/postgres-e2e'
		);
		expect(result.serverEnv.VITE_JWT_SECRET).toBe('ci-jwt');
	});

	it('uses dotEnv over probing, derives MAILPIT_API_URL, and mirrors server VITE_* vars', () => {
		const isPortReachable = vi.fn(() => true);
		const result = resolveE2eEnv({
			baseEnv: {},
			dotEnv: {
				DATABASE_URL: 'postgresql://local:local@localhost:5433/localdb',
				JWT_SECRET: 'local-jwt',
				SMTP_HOST: 'custom-mailhog'
			},
			isPortReachable
		});

		expect(isPortReachable).not.toHaveBeenCalled();
		expect(result.detectedDbSource).toBe('dotenv');
		expect(result.detectedMailpitSource).toBe('dotenv');
		expect(result.appEnv.MAILPIT_API_URL).toBe('http://custom-mailhog:8025');
		expect(result.serverEnv.DATABASE_URL).toBe('postgresql://local:local@localhost:5433/localdb');
		expect(result.serverEnv.VITE_DATABASE_URL).toBe(
			'postgresql://local:local@localhost:5433/localdb'
		);
		expect(result.serverEnv.VITE_JWT_SECRET).toBe('local-jwt');
	});

	it('auto-detects localhost:5433 and localhost:1025 without probing sibling containers', () => {
		const probed: Array<[string, number]> = [];
		const result = resolveE2eEnv({
			baseEnv: {},
			dotEnv: {},
			isPortReachable: (host, port) => {
				probed.push([host, port]);
				return host === 'localhost' && (port === 5433 || port === 1025);
			}
		});

		expect(probed).toEqual([
			['localhost', 5433],
			['localhost', 1025]
		]);
		expect(result.detectedDbSource).toBe('localhost');
		expect(result.detectedMailpitSource).toBe('localhost');
		expect(result.appEnv.DATABASE_URL).toBe('postgresql://wealldo:wealldo@localhost:5433/wealldo');
		expect(result.appEnv.SMTP_HOST).toBe('localhost');
		expect(result.appEnv.MAILPIT_API_URL).toBe('http://localhost:8025');
	});

	it('falls back to sibling containers wealldo-db:5432 and mailpit:1025 when localhost is unreachable', () => {
		const probed: Array<[string, number]> = [];
		const result = resolveE2eEnv({
			baseEnv: {},
			dotEnv: {},
			isPortReachable: (host, port) => {
				probed.push([host, port]);
				return (host === 'wealldo-db' && port === 5432) || (host === 'mailpit' && port === 1025);
			}
		});

		expect(probed).toEqual([
			['localhost', 5433],
			['wealldo-db', 5432],
			['localhost', 1025],
			['mailpit', 1025]
		]);
		expect(result.detectedDbSource).toBe('sibling-container');
		expect(result.detectedMailpitSource).toBe('sibling-container');
		expect(result.appEnv.DATABASE_URL).toBe('postgresql://wealldo:wealldo@wealldo-db:5432/wealldo');
		expect(result.appEnv.SMTP_HOST).toBe('mailpit');
		expect(result.appEnv.MAILPIT_API_URL).toBe('http://mailpit:8025');
		expect(result.serverEnv.VITE_DATABASE_URL).toBe(
			'postgresql://wealldo:wealldo@wealldo-db:5432/wealldo'
		);
	});

	it('returns safe fallback defaults when no env, dotEnv, or services are reachable', () => {
		const result = resolveE2eEnv({
			baseEnv: {},
			dotEnv: {},
			isPortReachable: () => false
		});

		expect(result.detectedDbSource).toBe('fallback');
		expect(result.detectedMailpitSource).toBe('fallback');
		expect(result.appEnv).toEqual({
			DATABASE_URL: 'postgresql://wealldo:wealldo@localhost:5433/wealldo',
			JWT_SECRET: 'e2e-test-jwt-secret',
			ADMIN_PASSWORD: 'secret',
			PUBLIC_NUFS_SOCKET_URL: 'http://localhost:3033',
			PUBLIC_VAPID_KEY: 'disabled',
			SMTP_HOST: 'localhost',
			SMTP_PORT: '1025',
			SMTP_USER: '',
			SMTP_PASS: '',
			MAILPIT_API_URL: 'http://localhost:8025'
		});
		expect(result.serverEnv).toEqual({
			DATABASE_URL: 'postgresql://wealldo:wealldo@localhost:5433/wealldo',
			VITE_DATABASE_URL: 'postgresql://wealldo:wealldo@localhost:5433/wealldo',
			VITE_JWT_SECRET: 'e2e-test-jwt-secret',
			VITE_HOST: 'localhost',
			VITE_PORT: '3033',
			VITE_CORS_ORIGINS: 'http://localhost:5173,http://localhost:4173'
		});
		expect(result.serverEnv).not.toHaveProperty('VITE_VAPID_PUBLIC_KEY');
		expect(result.serverEnv).not.toHaveProperty('VITE_VAPID_PRIVATE_KEY');
		expect(result.serverEnv).not.toHaveProperty('VITE_VAPID_CONTACT_EMAIL');
		expect(result.sharedEnv).toEqual(result.appEnv);
	});

	it('respects explicit VITE_DATABASE_URL and VITE_JWT_SECRET overrides in baseEnv', () => {
		const result = resolveE2eEnv({
			baseEnv: {
				DATABASE_URL: 'postgresql://app-user:pw@db:5432/appdb',
				VITE_DATABASE_URL: 'postgresql://server-user:pw@db:5432/serverdb',
				JWT_SECRET: 'app-secret',
				VITE_JWT_SECRET: 'server-secret'
			},
			dotEnv: {},
			isPortReachable: () => false
		});

		expect(result.appEnv.DATABASE_URL).toBe('postgresql://app-user:pw@db:5432/appdb');
		expect(result.serverEnv.DATABASE_URL).toBe('postgresql://app-user:pw@db:5432/appdb');
		expect(result.serverEnv.VITE_DATABASE_URL).toBe('postgresql://server-user:pw@db:5432/serverdb');
		expect(result.appEnv.JWT_SECRET).toBe('app-secret');
		expect(result.serverEnv.VITE_JWT_SECRET).toBe('server-secret');
	});

	it('buildChildEnv strips undefined values and applies overrides', () => {
		const child = buildChildEnv(
			{ KEEP: 'yes', OVERRIDE: 'old', DROP: undefined },
			{ OVERRIDE: 'new', ADDED: '123' }
		);

		expect(child).toEqual({
			KEEP: 'yes',
			OVERRIDE: 'new',
			ADDED: '123'
		});
	});

	it('readDotEnvFile returns empty object when file does not exist', () => {
		expect(readDotEnvFile('/tmp/wealldo-definitely-missing-env-file')).toEqual({});
	});

	it('probeTcpPort detects a live ephemeral TCP server and returns false after close', async () => {
		const server = net.createServer();
		await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
		const address = server.address();
		if (!address || typeof address === 'string') {
			server.close();
			throw new Error('Expected TCP AddressInfo');
		}

		try {
			expect(probeTcpPort('127.0.0.1', address.port, 2000)).toBe(true);
		} finally {
			await new Promise<void>((resolve, reject) =>
				server.close((err) => (err ? reject(err) : resolve()))
			);
		}

		expect(probeTcpPort('127.0.0.1', address.port, 300)).toBe(false);
	});

	describe('shouldOpenHtmlReport', () => {
		it('returns never when CI is set', () => {
			expect(
				shouldOpenHtmlReport({
					env: { CI: 'true', DISPLAY: ':0' },
					isTTY: true,
					platform: 'linux'
				})
			).toBe('never');
		});

		it('returns never when stdout is not a TTY', () => {
			expect(
				shouldOpenHtmlReport({
					env: { DISPLAY: ':0' },
					isTTY: false,
					platform: 'linux'
				})
			).toBe('never');
		});

		it('returns never on headless Linux without DISPLAY or WAYLAND_DISPLAY', () => {
			expect(
				shouldOpenHtmlReport({
					env: {},
					isTTY: true,
					platform: 'linux'
				})
			).toBe('never');
		});

		it('returns on-failure on Linux TTY with DISPLAY', () => {
			expect(
				shouldOpenHtmlReport({
					env: { DISPLAY: ':0' },
					isTTY: true,
					platform: 'linux'
				})
			).toBe('on-failure');
		});

		it('returns on-failure on macOS TTY without DISPLAY', () => {
			expect(
				shouldOpenHtmlReport({
					env: {},
					isTTY: true,
					platform: 'darwin'
				})
			).toBe('on-failure');
		});
	});
});
