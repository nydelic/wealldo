import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { parseEnv } from 'node:util';

export type PortProbe = (host: string, port: number) => boolean;

export type EnvSource = 'env' | 'dotenv' | 'localhost' | 'sibling-container' | 'fallback';

export interface ResolveE2eEnvOptions {
	baseEnv: Record<string, string | undefined>;
	dotEnv?: Record<string, string | undefined>;
	isPortReachable?: PortProbe;
}

export interface ResolvedE2eEnv {
	appEnv: Record<string, string>;
	serverEnv: Record<string, string>;
	sharedEnv: Record<string, string>;
	detectedDbSource: EnvSource;
	detectedMailpitSource: EnvSource;
}

const LOCALHOST_DB_URL = 'postgresql://wealldo:wealldo@localhost:5433/wealldo';
const SIBLING_DB_URL = 'postgresql://wealldo:wealldo@wealldo-db:5432/wealldo';

const TCP_PROBE_SCRIPT = [
	"const net = require('node:net');",
	'const [host, portStr, timeoutStr] = process.argv.slice(1);',
	'const socket = net.createConnection({ host, port: Number(portStr) });',
	'const finish = (code) => { socket.destroy(); process.exit(code); };',
	'socket.setTimeout(Number(timeoutStr));',
	"socket.once('connect', () => finish(0));",
	"socket.once('timeout', () => finish(1));",
	"socket.once('error', () => finish(1));"
].join(' ');

function nonEmpty(value: string | undefined): string | undefined {
	return typeof value === 'string' && value.length > 0 ? value : undefined;
}

/**
 * Synchronously checks whether a TCP port accepts connections within `timeoutMs`.
 */
export function probeTcpPort(host: string, port: number, timeoutMs = 300): boolean {
	const result = spawnSync(
		process.execPath,
		['-e', TCP_PROBE_SCRIPT, host, String(port), String(timeoutMs)],
		{
			stdio: 'ignore',
			timeout: Math.max(timeoutMs + 700, 1000)
		}
	);
	return result.status === 0;
}

/**
 * Parses a `.env` file into key-value pairs if present, returning `{}` otherwise.
 */
export function readDotEnvFile(envPath: string): Record<string, string | undefined> {
	if (!fs.existsSync(envPath)) {
		return {};
	}
	return parseEnv(fs.readFileSync(envPath, 'utf-8'));
}

/**
 * Converts a process-env-like record into a defined string map with overrides applied.
 */
export function buildChildEnv(
	baseEnv: Record<string, string | undefined>,
	overrides: Record<string, string>
): Record<string, string> {
	const env: Record<string, string> = {};
	for (const [key, value] of Object.entries(baseEnv)) {
		if (value !== undefined) {
			env[key] = value;
		}
	}
	return { ...env, ...overrides };
}

/**
 * Resolves Playwright E2E environment variables in precedence order:
 * explicit `baseEnv` > `dotEnv` > reachable local/sibling services > safe test fallbacks.
 */
export function resolveE2eEnv(options: ResolveE2eEnvOptions): ResolvedE2eEnv {
	const { baseEnv, dotEnv = {}, isPortReachable = probeTcpPort } = options;

	const pickNonEmpty = (key: string): string | undefined =>
		nonEmpty(baseEnv[key]) ?? nonEmpty(dotEnv[key]);

	const pickDefined = (key: string, fallback: string): string => {
		if (baseEnv[key] !== undefined) {
			return baseEnv[key];
		}
		if (dotEnv[key] !== undefined) {
			return dotEnv[key];
		}
		return fallback;
	};

	let databaseUrl: string;
	let detectedDbSource: EnvSource;

	const envDbUrl = nonEmpty(baseEnv.DATABASE_URL);
	const dotEnvDbUrl = nonEmpty(dotEnv.DATABASE_URL);
	const envViteDbUrl = nonEmpty(baseEnv.VITE_DATABASE_URL);
	const dotEnvViteDbUrl = nonEmpty(dotEnv.VITE_DATABASE_URL);

	if (envDbUrl) {
		databaseUrl = envDbUrl;
		detectedDbSource = 'env';
	} else if (dotEnvDbUrl) {
		databaseUrl = dotEnvDbUrl;
		detectedDbSource = 'dotenv';
	} else if (envViteDbUrl) {
		databaseUrl = envViteDbUrl;
		detectedDbSource = 'env';
	} else if (dotEnvViteDbUrl) {
		databaseUrl = dotEnvViteDbUrl;
		detectedDbSource = 'dotenv';
	} else if (isPortReachable('localhost', 5433)) {
		databaseUrl = LOCALHOST_DB_URL;
		detectedDbSource = 'localhost';
	} else if (isPortReachable('wealldo-db', 5432)) {
		databaseUrl = SIBLING_DB_URL;
		detectedDbSource = 'sibling-container';
	} else {
		databaseUrl = LOCALHOST_DB_URL;
		detectedDbSource = 'fallback';
	}

	let smtpHost: string;
	let detectedMailpitSource: EnvSource;

	const envSmtpHost = nonEmpty(baseEnv.SMTP_HOST);
	const dotEnvSmtpHost = nonEmpty(dotEnv.SMTP_HOST);

	if (envSmtpHost) {
		smtpHost = envSmtpHost;
		detectedMailpitSource = 'env';
	} else if (dotEnvSmtpHost) {
		smtpHost = dotEnvSmtpHost;
		detectedMailpitSource = 'dotenv';
	} else if (isPortReachable('localhost', 1025)) {
		smtpHost = 'localhost';
		detectedMailpitSource = 'localhost';
	} else if (isPortReachable('mailpit', 1025)) {
		smtpHost = 'mailpit';
		detectedMailpitSource = 'sibling-container';
	} else {
		smtpHost = 'localhost';
		detectedMailpitSource = 'fallback';
	}

	const smtpPort = pickNonEmpty('SMTP_PORT') ?? '1025';
	const smtpUser = pickDefined('SMTP_USER', '');
	const smtpPass = pickDefined('SMTP_PASS', '');
	const mailpitApiUrl = pickNonEmpty('MAILPIT_API_URL') ?? `http://${smtpHost}:8025`;

	const jwtSecret =
		pickNonEmpty('JWT_SECRET') ?? pickNonEmpty('VITE_JWT_SECRET') ?? 'e2e-test-jwt-secret';
	const adminPassword = pickDefined('ADMIN_PASSWORD', 'secret');
	const publicNufsSocketUrl = pickNonEmpty('PUBLIC_NUFS_SOCKET_URL') ?? 'http://localhost:3033';
	const publicVapidKey = pickNonEmpty('PUBLIC_VAPID_KEY') ?? 'disabled';

	const appEnv: Record<string, string> = {
		DATABASE_URL: databaseUrl,
		JWT_SECRET: jwtSecret,
		ADMIN_PASSWORD: adminPassword,
		PUBLIC_NUFS_SOCKET_URL: publicNufsSocketUrl,
		PUBLIC_VAPID_KEY: publicVapidKey,
		SMTP_HOST: smtpHost,
		SMTP_PORT: smtpPort,
		SMTP_USER: smtpUser,
		SMTP_PASS: smtpPass,
		MAILPIT_API_URL: mailpitApiUrl
	};

	const serverEnv: Record<string, string> = {
		DATABASE_URL: databaseUrl,
		VITE_DATABASE_URL: nonEmpty(baseEnv.VITE_DATABASE_URL) ?? databaseUrl,
		VITE_JWT_SECRET: nonEmpty(baseEnv.VITE_JWT_SECRET) ?? jwtSecret,
		VITE_HOST: nonEmpty(baseEnv.VITE_HOST) ?? 'localhost',
		VITE_PORT: nonEmpty(baseEnv.VITE_PORT) ?? '3033',
		VITE_CORS_ORIGINS:
			nonEmpty(baseEnv.VITE_CORS_ORIGINS) ?? 'http://localhost:5173,http://localhost:4173'
	};

	return {
		appEnv,
		serverEnv,
		sharedEnv: { ...appEnv },
		detectedDbSource,
		detectedMailpitSource
	};
}

export interface HtmlReportOpenOptions {
	env: Record<string, string | undefined>;
	isTTY: boolean;
	platform: NodeJS.Platform;
}

/**
 * Determines whether Playwright should open the HTML report server after a run.
 * Returns `'never'` in CI, non-TTY shells, and headless Linux environments (including agent PTYs).
 */
export function shouldOpenHtmlReport(options: HtmlReportOpenOptions): 'never' | 'on-failure' {
	const { env, isTTY, platform } = options;
	if (env.CI || !isTTY) {
		return 'never';
	}
	if (platform === 'linux' && !env.DISPLAY && !env.WAYLAND_DISPLAY) {
		return 'never';
	}
	return 'on-failure';
}
