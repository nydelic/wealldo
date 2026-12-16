import path from 'node:path';
import adapter from '@sveltejs/adapter-node';

import { defineConfig } from 'vitest/config';
// import { playwright } from '@vitest/browser-playwright';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	resolve: {
		alias: {
			$shared: path.resolve(import.meta.dirname, '../shared/src')
		}
	},
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: { experimental: { async: true } },
			adapter: adapter(),
			experimental: { remoteFunctions: true }
		})
	],
	test: {
		expect: { requireAssertions: true },

		projects: [
			{
				extends: './vite.config.ts',

				test: {
					name: 'client',

					// browser: {
					// 	enabled: true,
					// 	provider: playwright(),
					// 	instances: [{ browser: 'chromium', headless: true }]
					// },

					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},

			{
				extends: './vite.config.ts',

				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
