import fs from 'fs';
import path from 'path';
import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'url';
import { parseEnv } from 'node:util';
import { readFileSync } from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// detect if running from VSCODE extension
const isRunningFromVSCode = process.env.VSCODE_PID !== undefined;
if (isRunningFromVSCode) {
	console.info(
		'⏳ Detected running from VSCode extension. Slowing down Playwright for debugging... ⏳'
	);
}

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
	console.info('Loading environment variables from .env file for Playwright tests...');
	const envContent = readFileSync(envPath, 'utf-8');
	const parsed = parseEnv(envContent);

	// Manually merge it into process.env
	Object.assign(process.env, parsed);
} else {
	console.info('No .env file found. Relying on existing environment variables.');
}

export const STORAGE_STATE_U1 = path.join(__dirname, 'playwright', '.auth', 'user1.json');
export const STORAGE_STATE_U2 = path.join(__dirname, 'playwright', '.auth', 'user2.json');
export const STORAGE_STATE_U3 = path.join(__dirname, 'playwright', '.auth', 'user3.json');
export const STORAGE_STATE_U4 = path.join(__dirname, 'playwright', '.auth', 'user4.json');

const allUserStates = [STORAGE_STATE_U1, STORAGE_STATE_U2, STORAGE_STATE_U3, STORAGE_STATE_U4];
allUserStates.forEach((statePath) => {
	// create folder if not exists:
	fs.mkdirSync(path.dirname(statePath), { recursive: true });
	// create empty files if not exists:
	if (!fs.existsSync(statePath)) {
		fs.writeFileSync(statePath, '{}');
	}
});

export default defineConfig({
	retries: process.env.CI ? 1 : 0,
	fullyParallel: true,
	webServer: [
		{
			name: 'App',
			command: 'pnpm run build && pnpm run preview --port 5173', // start on same port as dev server for both CI and local testing
			port: 5173,
			reuseExistingServer: true,
			stdout: 'pipe'
		},
		{
			name: 'Server',
			command: 'pnpm start',
			port: 3033,
			cwd: path.join(__dirname, '..', 'server'),
			reuseExistingServer: true,
			stdout: 'pipe'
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
			dependencies: ['global-setup']
		}
	],
	use: {
		baseURL: 'http://localhost:5173',
		viewport: { width: 620, height: 900 },
		screenshot: 'only-on-failure',
		trace: 'on-first-retry',
		launchOptions: {
			slowMo: isRunningFromVSCode ? 100 : 0 // slow down for debugging in VSCode
		}
	},
	reporter: [['html', { open: !process.env.CI }]]
});
