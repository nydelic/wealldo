import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FileMigrationProvider, Migrator } from 'kysely/migration';
import { createDb } from '$shared/database/createDb';
import { getServerEnv } from './env';

const TRANSIENT_ERROR_CODES = new Set([
	'ECONNREFUSED',
	'ENOTFOUND',
	'ETIMEDOUT',
	'EAI_AGAIN',
	'57P03'
]);

function parsePositiveIntEnv(name: string, fallback: number): number {
	const raw = process.env[name];
	if (!raw) return fallback;
	const parsed = Number(raw);
	if (!/^\d+$/.test(raw) || !Number.isSafeInteger(parsed) || parsed < 1) {
		throw new Error(`Invalid ${name}: "${raw}". Expected a positive integer.`);
	}
	return parsed;
}

function getErrorCode(error: unknown): string | undefined {
	if (typeof error === 'object' && error !== null && 'code' in error) {
		const code = (error as { code?: unknown }).code;
		return typeof code === 'string' ? code : undefined;
	}
	return undefined;
}

function getErrorCause(error: unknown): unknown {
	if (typeof error === 'object' && error !== null && 'cause' in error) {
		return (error as { cause?: unknown }).cause;
	}
	return undefined;
}

function isTransientDbError(error: unknown, seen = new Set<unknown>()): boolean {
	if (!error || typeof error !== 'object' || seen.has(error)) {
		return false;
	}
	seen.add(error);

	const code = getErrorCode(error);
	if (code && TRANSIENT_ERROR_CODES.has(code)) {
		return true;
	}

	if (error instanceof AggregateError) {
		return error.errors.some((nested) => isTransientDbError(nested, seen));
	}

	const cause = getErrorCause(error);
	return cause !== undefined && isTransientDbError(cause, seen);
}

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes pending Kysely database migrations, retrying transient connection
 * errors while PostgreSQL finishes booting.
 */
async function runMigrations(): Promise<void> {
	const { databaseUrl } = getServerEnv();
	if (!databaseUrl) {
		throw new Error('DATABASE_URL or VITE_DATABASE_URL must be defined');
	}

	const defaultMigrationsDir = path.resolve(
		path.dirname(fileURLToPath(import.meta.url)),
		'../.config/migrations'
	);
	const migrationFolder = process.env.MIGRATIONS_DIR || defaultMigrationsDir;
	const maxAttempts = parsePositiveIntEnv('DB_MIGRATE_MAX_ATTEMPTS', 30);
	const retryDelayMs = parsePositiveIntEnv('DB_MIGRATE_RETRY_DELAY_MS', 1000);

	for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
		const db = createDb(databaseUrl);
		try {
			const migrator = new Migrator({
				db,
				provider: new FileMigrationProvider({
					fs,
					path,
					migrationFolder,
					// Use Node's native TS loader with a file:// URL so migrations run without vite-node/jiti.
					import: (filePath: string) => import(/* @vite-ignore */ pathToFileURL(filePath).href)
				})
			});

			const { error, results } = await migrator.migrateToLatest();

			for (const result of results ?? []) {
				if (result.status === 'Success') {
					console.log(`[Migrate] Executed migration "${result.migrationName}" (Success)`);
				} else if (result.status === 'Error') {
					console.error(`[Migrate] Failed migration "${result.migrationName}"`);
				}
			}

			if (error) {
				throw error;
			}

			console.log('[Migrate] Migrations complete.');
			return;
		} catch (error) {
			if (isTransientDbError(error) && attempt < maxAttempts) {
				console.warn(
					`[Migrate] Database not ready (attempt ${attempt}/${maxAttempts}), retrying in ${retryDelayMs}ms...`
				);
				await delay(retryDelayMs);
				continue;
			}
			throw error;
		} finally {
			await db.destroy();
		}
	}
}

runMigrations().catch((error: unknown) => {
	console.error('[Migrate] Migration failed:', error);
	process.exit(1);
});
