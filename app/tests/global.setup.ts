import { test as setup } from '@playwright/test';
import path from 'path';
import { execSync } from 'child_process';

setup('setup db and seed', async () => {
	// db reset via npm run db:reset
	try {
		const projectRoot = path.resolve(new URL(import.meta.url).pathname, '../../../server');
		console.log('--- Seeding Database At ', projectRoot, '---');
		// This runs your npm script exactly as if you typed it in the terminal
		execSync('pnpm run db:reset', {
			stdio: 'inherit',
			cwd: projectRoot
		});

		console.log('--- Database Seeded Successfully ---');
	} catch (error) {
		console.error('--- Database Seeding Failed ---');
		console.error(error);
		// Exit the process so tests don't run on a broken DB
		process.exit(1);
	}
});
