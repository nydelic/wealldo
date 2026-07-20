import { handlers as wealldoProjectHandlers } from '$server/store/wealldo-project/handlers';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { db } from '$server/database/db';
import { validateToken } from '$shared/utils/auth';
import { getChoreStoreById } from '../generic/getChoreStoreById';
import { metaBuilderChores } from '../wealldo-project/metaBuilder';
import getObfuscatedStoreStateWealldoProject from '../wealldo-project/getObfuscatedStoreState';
import type { StoreDefinitions, StoreInstance } from '@nufs/server';
import type { UrlWithParsedQuery } from 'url';

async function wealldoValidateToken(_: string, urlWQuery: UrlWithParsedQuery) {
	const token = urlWQuery.query.token as string;
	return await validateToken(token, import.meta.env.VITE_JWT_SECRET, db, console.error);
}

export const wealldoStoreControlMap: StoreDefinitions<WealldoStores> = {
	'wealldo-project': {
		handlers: wealldoProjectHandlers,
		aggregators: {
			buildMeta: metaBuilderChores,
			buildObfuscatedState: getObfuscatedStoreStateWealldoProject
		},
		auth: {
			validateConnection: wealldoValidateToken
		},
		storage: {
			retrieveInstanceById: getChoreStoreById,
			persistStoreInstance: async (storeId, _instance, latestState) => {
				// no history persistence needed of diffs, build new instance:
				const instanceToPersist: StoreInstance<WealldoStores, 'wealldo-project'> = {
					type: 'wealldo-project',
					initial: latestState,
					events: []
				};
				await db
					.updateTable('wealldo-project')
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
