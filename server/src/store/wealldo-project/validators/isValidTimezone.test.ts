import { describe, it, expect } from 'vitest';
import { CommandValidationError } from '@nufs/server';
import { isValidTimezone } from './isValidTimezone';

describe('isValidTimezone', () => {
	it('accepts valid IANA timezones', () => {
		expect.assertions(3);
		expect(() => isValidTimezone('UTC')({} as any)).not.toThrow();
		expect(() => isValidTimezone('Europe/Zurich')({} as any)).not.toThrow();
		expect(() => isValidTimezone('America/New_York')({} as any)).not.toThrow();
	});

	it('throws CommandValidationError for invalid values', () => {
		expect.assertions(4);
		expect(() => isValidTimezone('')({} as any)).toThrowError(CommandValidationError);
		expect(() => isValidTimezone('Invalid/Zone')({} as any)).toThrowError(CommandValidationError);
		expect(() => isValidTimezone(' Europe/Zurich ')({} as any)).toThrowError(
			CommandValidationError
		);
		expect(() => isValidTimezone(123)({} as any)).toThrowError(CommandValidationError);
	});
});
