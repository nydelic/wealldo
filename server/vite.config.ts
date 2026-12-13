import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		alias: {
			$server: new URL('./src/', import.meta.url).pathname,
			$shared: new URL('../shared/src/', import.meta.url).pathname
		}
	},
	ssr: {
		noExternal: ['zod']
	},
	build: {
		ssr: true,
		target: 'node24',
		outDir: 'dist',
		rolldownOptions: {
			input: {
				index: 'src/index.ts',
				migrate: 'src/migrate.ts'
			}
		}
	},
	test: {
		include: ['./src/**/*.{test,spec}.{js,ts}']
	}
});
