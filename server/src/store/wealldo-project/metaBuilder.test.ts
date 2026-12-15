import { describe, expect, it, vi } from 'vitest';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { StoreInstance } from '@nufs/server';

vi.mock('$server/database/db', () => ({
	db: {}
}));

import { createMetaBuilderChores } from './metaBuilder';

const mockInstance = {} as unknown as StoreInstance<WealldoStores, 'wealldo-project'>;

describe('createMetaBuilderChores', () => {
	it('returns storeId and userId for household members', async () => {
		expect.assertions(2);
		const checkMembership = vi.fn(async () => true);
		const metaBuilder = createMetaBuilderChores(checkMembership);

		const meta = await metaBuilder('store-1', { id: 'user-1', username: 'alice' }, mockInstance);

		expect(checkMembership).toHaveBeenCalledWith('user-1', 'store-1');
		expect(meta).toEqual({ storeId: 'store-1', userId: 'user-1' });
	});

	it('rejects non-members with a Forbidden error', async () => {
		expect.assertions(2);
		const checkMembership = vi.fn(async () => false);
		const metaBuilder = createMetaBuilderChores(checkMembership);

		await expect(
			metaBuilder('store-1', { id: 'user-2', username: 'mallory' }, mockInstance)
		).rejects.toThrow(/Forbidden/);
		expect(checkMembership).toHaveBeenCalledWith('user-2', 'store-1');
	});
});
