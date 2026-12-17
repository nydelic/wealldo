import { describe, it, expect } from 'vitest';
import { isEligibleAssignee } from './isEligibleAssignee';
import { CommandValidationError } from '@nufs/server';

describe('isEligibleAssignee', () => {
	const context = {
		stateDraft: {
			player: {
				'player-1': { user: 'u1', displayName: 'Alice', points: 0 },
				'player-2': { user: 'u2', displayName: 'Bob', points: 0 },
				'player-3': { user: 'u3', displayName: 'Clara', points: 0 }
			},
			choreDefinitions: {
				'chore-pooled': {
					id: 'chore-pooled',
					kind: 'scheduled',
					schedulingStrategy: 'balanced',
					assigneePool: ['player-1', 'player-2']
				},
				'chore-everyone': {
					id: 'chore-everyone',
					kind: 'scheduled',
					schedulingStrategy: 'balanced',
					assigneePool: null
				},
				'chore-fixed': {
					id: 'chore-fixed',
					kind: 'scheduled',
					schedulingStrategy: 'fixed',
					assigneePool: ['player-1']
				}
			}
		}
	} as any;

	it('allows reassigning to a player inside the pool', () => {
		expect(() => isEligibleAssignee('chore-pooled', 'player-2')(context)).not.toThrow();
	});

	it('throws CommandValidationError when target is outside the pool', () => {
		expect(() => isEligibleAssignee('chore-pooled', 'player-3')(context)).toThrowError(
			CommandValidationError
		);
	});

	it('allows any joined player when pool is null or chore is fixed', () => {
		expect(() => isEligibleAssignee('chore-everyone', 'player-3')(context)).not.toThrow();
		expect(() => isEligibleAssignee('chore-fixed', 'player-3')(context)).not.toThrow();
	});
});
