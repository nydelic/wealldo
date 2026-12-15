import { describe, expect, it, vi } from 'vitest';
import type { DBClient } from '$shared/database/createDb';
import { isUserMemberOfStore } from './storeAccess';

function createMockDb(row: { store_id: string } | undefined) {
	const executeTakeFirst = vi.fn(async () => row);
	const secondWhere = vi.fn(() => ({ executeTakeFirst }));
	const firstWhere = vi.fn(() => ({ where: secondWhere }));
	const select = vi.fn(() => ({ where: firstWhere }));
	const selectFrom = vi.fn(() => ({ select }));

	return {
		db: { selectFrom } as unknown as Pick<DBClient, 'selectFrom'>,
		spies: { selectFrom, select, firstWhere, secondWhere, executeTakeFirst }
	};
}

describe('isUserMemberOfStore', () => {
	it('returns true when a user_store membership row exists', async () => {
		const { db, spies } = createMockDb({ store_id: 'store-123' });

		const result = await isUserMemberOfStore(db, 'user-123', 'store-123');

		expect(result).toBe(true);
		expect(spies.selectFrom).toHaveBeenCalledWith('user_store');
		expect(spies.select).toHaveBeenCalledWith('store_id');
		expect(spies.firstWhere).toHaveBeenCalledWith('user_id', '=', 'user-123');
		expect(spies.secondWhere).toHaveBeenCalledWith('store_id', '=', 'store-123');
	});

	it('returns false when no user_store membership row exists', async () => {
		const { db } = createMockDb(undefined);

		const result = await isUserMemberOfStore(db, 'user-999', 'store-123');

		expect(result).toBe(false);
	});
});
