import { handlers as nydelicChoresHandlers } from '$server/store/nydelic-chores/handlers';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { db } from '$server/database/db';
import { validateToken } from '$shared/utils/auth';
import { updateNydelicStore } from '../generic/publishNydelicStore';
import getNydelicStoreById from '../generic/getNydelicStoreById';
import { metaBuilderChores } from '../nydelic-chores/metaBuilder';
import getObfuscatedStoreStateNydelicChores from '../nydelic-chores/getObfuscatedStoreState';
import type { StoreDefinitions } from '@nufs/server';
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
			retrieveInstanceById: getNydelicStoreById,
			persistStoreInstance: updateNydelicStore,
			createNewInstance: async (payload) => {
				return {
					success: false,
					message: 'Store creation not via server please'
				};
			}
		}
	}
};
