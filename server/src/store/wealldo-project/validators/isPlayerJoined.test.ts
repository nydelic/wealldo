import { describe, it, expect } from 'vitest';
import { isPlayerJoined } from './isPlayerJoined';
import { CommandValidationError } from '@nufs/server';

describe('isPlayerJoined', () => {
	it('should not throw if the player is in the state', () => {
		expect.assertions(1);
		const validator = isPlayerJoined('player-1');
		const context = {
			stateDraft: {
				player: {
					'player-1': { id: 'player-1', name: 'Alice' }
				}
			}
		} as any;

		expect(() => validator(context)).not.toThrow();
	});

	it('should throw CommandValidationError if the player is missing', () => {
		expect.assertions(1);
		const validator = isPlayerJoined('player-1');
		const context = {
			stateDraft: {
				player: {
					'player-2': { id: 'player-2', name: 'Bob' }
				}
			}
		} as any;

		expect(() => validator(context)).toThrowError(CommandValidationError);
	});

	it('should throw CommandValidationError if playerId is null', () => {
		expect.assertions(1);
		const validator = isPlayerJoined(null);
		const context = {
			stateDraft: {
				player: {
					'player-1': { id: 'player-1', name: 'Alice' }
				}
			}
		} as any;

		expect(() => validator(context)).toThrowError(CommandValidationError);
	});
});
