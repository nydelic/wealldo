import { handlers as wealldoProjectHandlers } from '$server/store/wealldo-project/handlers';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { db } from '$server/database/db';
import { getServerEnv } from '$server/env';
import { validateToken } from '$shared/utils/auth';
import { getChoreStoreById } from '../generic/getChoreStoreById';
import { metaBuilderChores } from '../wealldo-project/metaBuilder';
import getObfuscatedStoreStateWealldoProject from '../wealldo-project/getObfuscatedStoreState';
import type { StoreDefinitions, StoreInstance } from '@nufs/server';
import type { UrlWithParsedQuery } from 'url';

async function wealldoValidateToken(_: string, urlWQuery: UrlWithParsedQuery) {
	const { jwtSecret } = getServerEnv();
	if (!jwtSecret) {
		throw new Error('JWT_SECRET or VITE_JWT_SECRET must be defined');
	}
	const token = urlWQuery.query.token as string;
	return await validateToken(token, jwtSecret, db, console.error);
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
			createNewInstance: async (_payload) => {
				return {
					success: false,
					message: 'Store creation not via server please'
				};
			}
		}
	}
};
