import { describe, it, expect } from 'vitest';
import { isValidPoints } from './isValidPoints';
import { CommandValidationError } from '@nufs/server';

describe('isValidPoints', () => {
	it('should not throw for valid non-negative integer points', () => {
		expect.assertions(2);
		const validator0 = isValidPoints(0);
		const validator10 = isValidPoints(10);
		
		expect(() => validator0({} as any)).not.toThrow();
		expect(() => validator10({} as any)).not.toThrow();
	});

	it('should throw CommandValidationError for invalid points', () => {
		expect.assertions(3);
		const validatorNegative = isValidPoints(-5);
		const validatorFloat = isValidPoints(5.5);
		const validatorNaN = isValidPoints(NaN);

		expect(() => validatorNegative({} as any)).toThrowError(CommandValidationError);
		expect(() => validatorFloat({} as any)).toThrowError(CommandValidationError);
		expect(() => validatorNaN({} as any)).toThrowError(CommandValidationError);
	});
});
