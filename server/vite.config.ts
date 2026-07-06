import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		alias: {
			$server: new URL('./src/', import.meta.url).pathname,
			$shared: new URL('../shared/src/', import.meta.url).pathname
		}
	},
	test: {
		include: ['./src/**/*.{test,spec}.{js,ts}']
	}
});
