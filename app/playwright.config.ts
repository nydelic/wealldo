/// <reference types="node" />
import path from 'path';
import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'url';
import { buildChildEnv, readDotEnvFile, resolveE2eEnv, shouldOpenHtmlReport } from './tests/e2eEnv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// detect if running from VSCODE extension
const isRunningFromVSCode = process.env.VSCODE_PID !== undefined;
if (isRunningFromVSCode) {
	console.info(
		'⏳ Detected running from VSCode extension. Slowing down Playwright for debugging... ⏳'
	);
}

const dotEnv = readDotEnvFile(path.join(__dirname, '.env'));
const resolvedEnv = resolveE2eEnv({ baseEnv: process.env, dotEnv });
console.info(
	`Resolved E2E environment (db: ${resolvedEnv.detectedDbSource}, mailpit: ${resolvedEnv.detectedMailpitSource}).`
);
Object.assign(process.env, resolvedEnv.sharedEnv);

const numWorkers = process.env.PLAYWRIGHT_WORKERS
	? parseInt(process.env.PLAYWRIGHT_WORKERS, 10)
	: process.env.WORKERS
		? parseInt(process.env.WORKERS, 10)
		: process.env.CI
			? 1
			: undefined;

console.info(`Playwright will use ${numWorkers ?? 'default'} workers for testing.`);

export default defineConfig({
	retries: process.env.CI ? 1 : 0,
	fullyParallel: true,
	workers: numWorkers,
	webServer: [
		{
			name: 'App',
			command: 'pnpm run build && pnpm run preview --port 5173', // start on same port as dev server for both CI and local testing
			port: 5173,
			reuseExistingServer: true,
			stdout: 'pipe',
			env: buildChildEnv(process.env, resolvedEnv.appEnv)
		},
		{
			name: 'Server',
			command: 'pnpm start',
			port: 3033,
			cwd: path.join(__dirname, '..', 'server'),
			reuseExistingServer: true,
			stdout: 'pipe',
			env: buildChildEnv(process.env, resolvedEnv.serverEnv)
		}
	],
	testDir: 'tests',
	projects: [
		{
			name: 'global-setup',
			testMatch: /global\.setup\.ts/
		},
		{
			name: 'e2e-tests',
			testMatch: /(.+\.)?(test|spec)\.[jt]s/,
			testIgnore: /showcase\.test\.ts/,
			dependencies: ['global-setup']
		},
		...(process.env.PLAYWRIGHT_SHOWCASE
			? [
					{
						name: 'showcase',
						testMatch: /showcase\.test\.ts/,
						dependencies: ['global-setup']
					}
				]
			: [])
	],
	use: {
		baseURL: 'http://localhost:5173',
		viewport: { width: 620, height: 900 },
		screenshot: 'only-on-failure',
		trace: 'on-first-retry',
		reducedMotion: 'reduce',
		launchOptions: {
			slowMo: isRunningFromVSCode ? 100 : 0 // slow down for debugging in VSCode
		}
	},
	reporter: [
		[
			'html',
			{
				open: shouldOpenHtmlReport({
					env: process.env,
					isTTY: Boolean(process.stdout.isTTY),
					platform: process.platform
				})
			}
		]
	]
});
