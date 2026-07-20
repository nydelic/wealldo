import { handlers as nydelicChoresHandlers } from '$server/store/nydelic-chores/handlers';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { db } from '$server/database/db';
import { validateToken } from '$shared/utils/auth';
import { getChoreStoreById } from '../generic/getChoreStoreById';
import { metaBuilderChores } from '../nydelic-chores/metaBuilder';
import getObfuscatedStoreStateNydelicChores from '../nydelic-chores/getObfuscatedStoreState';
import type { StoreDefinitions, StoreInstance } from '@nufs/server';
import type { UrlWithParsedQuery } from 'url';

async function nydelicValidateToken(_: string, urlWQuery: UrlWithParsedQuery) {
	const token = urlWQuery.query.token as string;
	return await validateToken(token, import.meta.env.VITE_JWT_SECRET, db, console.error);
}

export const nydelicStoreControlMap: StoreDefinitions<NydelicStores> = {
	'nydelic-chores': {
		handlers: nydelicChoresHandlers,
		aggregators: {
			buildMeta: metaBuilderChores,
			buildObfuscatedState: getObfuscatedStoreStateNydelicChores
		},
		auth: {
			validateConnection: nydelicValidateToken
		},
		storage: {
			retrieveInstanceById: getChoreStoreById,
			persistStoreInstance: async (storeId, _instance, latestState) => {
				// no history persistence needed of diffs, build new instance:
				const instanceToPersist: StoreInstance<NydelicStores, 'nydelic-chores'> = {
					type: 'nydelic-chores',
					initial: latestState,
					events: []
				};
				await db
					.updateTable('store')
					.set({ data: JSON.stringify(instanceToPersist) })
					.where('id', '=', storeId)
					.execute();
			},
			createNewInstance: async (payload) => {
				return {
					success: false,
					message: 'Store creation not via server please'
				};
			}
		}
	}
};
