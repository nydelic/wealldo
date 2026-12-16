import { describe, it, expect } from 'vitest';
import { isValidAssigneePool } from './isValidAssigneePool';
import { CommandValidationError } from '@nufs/server';

describe('isValidAssigneePool', () => {
	const context = {
		stateDraft: {
			player: {
				'player-1': { user: 'u1', displayName: 'Alice', points: 0 },
				'player-2': { user: 'u2', displayName: 'Bob', points: 0 }
			}
		}
	} as any;

	it('allows null and undefined (everyone)', () => {
		expect(() => isValidAssigneePool(null)(context)).not.toThrow();
		expect(() => isValidAssigneePool(undefined)(context)).not.toThrow();
	});

	it('allows valid subset of joined players', () => {
		expect(() => isValidAssigneePool(['player-1'])(context)).not.toThrow();
		expect(() => isValidAssigneePool(['player-1', 'player-2'])(context)).not.toThrow();
	});

	it('throws CommandValidationError for an empty array', () => {
		expect(() => isValidAssigneePool([])(context)).toThrowError(CommandValidationError);
	});

	it('throws CommandValidationError when any playerId is not joined', () => {
		expect(() => isValidAssigneePool(['player-1', 'missing-player'])(context)).toThrowError(
			CommandValidationError
		);
		expect(() => isValidAssigneePool([''])(context)).toThrowError(CommandValidationError);
	});

	it('throws CommandValidationError for Object.prototype property names', () => {
		expect(() => isValidAssigneePool(['toString'])(context)).toThrowError(CommandValidationError);
		expect(() => isValidAssigneePool(['constructor'])(context)).toThrowError(
			CommandValidationError
		);
	});
});
