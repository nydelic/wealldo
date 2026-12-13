import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

function readEnvFile(filePath) {
	if (!fs.existsSync(filePath)) {
		return {};
	}
	return parseEnv(fs.readFileSync(filePath, 'utf-8'));
}

const [command, ...args] = process.argv.slice(2);
if (!command) {
	console.error('Usage: node scripts/with-env-defaults.mjs <command> [...args]');
	process.exit(1);
}

const exampleEnv = readEnvFile(path.join(appRoot, '.env.example'));
// Check `.env` only to avoid shadowing locally configured values with `.env.example` defaults.
const dotEnv = readEnvFile(path.join(appRoot, '.env'));

const childEnv = { ...process.env };
for (const [key, value] of Object.entries(exampleEnv)) {
	if (childEnv[key] === undefined && dotEnv[key] === undefined && value !== undefined) {
		childEnv[key] = value;
	}
}

const result = spawnSync(command, args, {
	env: childEnv,
	stdio: 'inherit',
	shell: process.platform === 'win32'
});

if (result.error) {
	console.error(result.error);
	process.exit(1);
}

if (result.signal) {
	process.kill(process.pid, result.signal);
}

process.exit(result.status ?? 1);
