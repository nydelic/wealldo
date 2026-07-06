import { describe, it, expect } from 'vitest';
import { cn } from '../utils';

describe('utils', () => {
	describe('cn', () => {
		it('should merge tailwind classes', () => {
			expect.assertions(1);
			expect(cn('px-2 py-1', 'p-4')).toBe('p-4');
		});

		it('should handle conditional classes', () => {
			expect.assertions(1);
			// eslint-disable-next-line no-constant-binary-expression
			expect(cn('text-red-500', false && 'bg-blue-500', true && 'text-lg')).toBe(
				'text-red-500 text-lg'
			);
		});
	});
});
