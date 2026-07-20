import { describe, it, expect } from 'vitest';
import { calculateSettlement } from './calculateSettlement';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

// Helper to create a basic state mock for tests
function createMockState(players: string[], expenses: any[]): StoreState {
	const playerObj: any = {};
	players.forEach((p) => {
		playerObj[p] = { nickname: p, active: true };
	});
	return {
		player: playerObj,
		finances: {
			expenses,
			settlements: []
		}
	} as unknown as StoreState;
}

describe('calculateSettlement', () => {
	it('should return empty array if no expenses exist', () => {
		const state = createMockState(['p1', 'p2'], []);
		const result = calculateSettlement(state);
		expect(result).toEqual([]);
	});

	it('should ignore already settled expenses', () => {
		const state = createMockState(
			['p1', 'p2'],
			[
				{
					id: 'e1',
					amount: 100,
					payeeId: 'p1',
					beneficiaryIds: ['p1', 'p2'],
					date: 1,
					settlementId: 's1'
				}
			]
		);
		const result = calculateSettlement(state);
		expect(result).toEqual([]);
	});

	it('should handle a simple expense split among all users', () => {
		// p1 pays 300, split between p1, p2, p3
		// p1 should get 100 from p2, 100 from p3
		const state = createMockState(
			['p1', 'p2', 'p3'],
			[{ id: 'e1', amount: 300, payeeId: 'p1', beneficiaryIds: ['p1', 'p2', 'p3'], date: 1 }]
		);
		const result = calculateSettlement(state);

		// p1 paid 300, used 100 -> net +200
		// p2 paid 0, used 100 -> net -100
		// p3 paid 0, used 100 -> net -100

		// Sort result by toPlayerId for deterministic assertion if they have same amounts
		const sorted = [...result].sort((a, b) => a.fromPlayerId.localeCompare(b.fromPlayerId));

		expect(sorted).toEqual([
			{ fromPlayerId: 'p2', toPlayerId: 'p1', amount: 100 },
			{ fromPlayerId: 'p3', toPlayerId: 'p1', amount: 100 }
		]);
	});

	it('should handle a legacy expense with null beneficiaryIds', () => {
		// Legacy behavior: null implied all players in household
		const state = createMockState(
			['p1', 'p2'],
			[{ id: 'e1', amount: 500, payeeId: 'p2', beneficiaryIds: null, date: 1 }]
		);
		const result = calculateSettlement(state);

		// p2 paid 500, split by 2 -> p2 gets 250 from p1
		expect(result).toEqual([{ fromPlayerId: 'p1', toPlayerId: 'p2', amount: 250 }]);
	});

	it('should handle an expense where payee is not a beneficiary', () => {
		// p1 buys a gift for p2 and p3 for 200
		const state = createMockState(
			['p1', 'p2', 'p3'],
			[{ id: 'e1', amount: 200, payeeId: 'p1', beneficiaryIds: ['p2', 'p3'], date: 1 }]
		);
		const result = calculateSettlement(state);

		// p1 paid 200, used 0 -> net +200
		// p2 paid 0, used 100 -> net -100
		// p3 paid 0, used 100 -> net -100
		const sorted = [...result].sort((a, b) => a.fromPlayerId.localeCompare(b.fromPlayerId));

		expect(sorted).toEqual([
			{ fromPlayerId: 'p2', toPlayerId: 'p1', amount: 100 },
			{ fromPlayerId: 'p3', toPlayerId: 'p1', amount: 100 }
		]);
	});

	it('should aggregate multiple expenses efficiently', () => {
		// p1 pays 300 for p1, p2, p3 (p1:+200, p2:-100, p3:-100)
		// p2 pays 150 for p1, p3     (p2:+150, p1:-75, p3:-75)
		// Net before settlement:
		// p1: 200 - 75 = 125 (creditor)
		// p2: -100 + 150 = 50 (creditor)
		// p3: -100 - 75 = -175 (debtor)
		const state = createMockState(
			['p1', 'p2', 'p3'],
			[
				{ id: 'e1', amount: 300, payeeId: 'p1', beneficiaryIds: ['p1', 'p2', 'p3'], date: 1 },
				{ id: 'e2', amount: 150, payeeId: 'p2', beneficiaryIds: ['p1', 'p3'], date: 2 }
			]
		);
		const result = calculateSettlement(state);

		// p3 owes 175 total.
		// Creditors are p1 (125) and p2 (50).
		// p3 should pay p1 125, and p3 should pay p2 50.
		const sorted = [...result].sort((a, b) => a.toPlayerId.localeCompare(b.toPlayerId));

		expect(sorted).toEqual([
			{ fromPlayerId: 'p3', toPlayerId: 'p1', amount: 125 },
			{ fromPlayerId: 'p3', toPlayerId: 'p2', amount: 50 }
		]);
	});

	it('should resolve cyclic debts with no transactions', () => {
		// p1 pays 120 for p2
		// p2 pays 120 for p3
		// p3 pays 120 for p1
		// Net balances should be exactly 0 for everyone.
		const state = createMockState(
			['p1', 'p2', 'p3'],
			[
				{ id: 'e1', amount: 120, payeeId: 'p1', beneficiaryIds: ['p2'], date: 1 },
				{ id: 'e2', amount: 120, payeeId: 'p2', beneficiaryIds: ['p3'], date: 2 },
				{ id: 'e3', amount: 120, payeeId: 'p3', beneficiaryIds: ['p1'], date: 3 }
			]
		);
		const result = calculateSettlement(state);
		expect(result).toEqual([]);
	});

	it('should resolve complex messy debts optimally', () => {
		// p1 pays 100 for p2
		// p2 pays 50 for p3
		// p3 pays 20 for p1
		// Nets:
		// p1: +100 - 20 = 80
		// p2: -100 + 50 = -50
		// p3: -50 + 20 = -30
		const state = createMockState(
			['p1', 'p2', 'p3'],
			[
				{ id: 'e1', amount: 100, payeeId: 'p1', beneficiaryIds: ['p2'], date: 1 },
				{ id: 'e2', amount: 50, payeeId: 'p2', beneficiaryIds: ['p3'], date: 2 },
				{ id: 'e3', amount: 20, payeeId: 'p3', beneficiaryIds: ['p1'], date: 3 }
			]
		);
		const result = calculateSettlement(state);

		// Debtors: p2 (50), p3 (30)
		// Creditors: p1 (80)
		const sorted = [...result].sort((a, b) => a.fromPlayerId.localeCompare(b.fromPlayerId));

		expect(sorted).toEqual([
			{ fromPlayerId: 'p2', toPlayerId: 'p1', amount: 50 },
			{ fromPlayerId: 'p3', toPlayerId: 'p1', amount: 30 }
		]);
	});
});
