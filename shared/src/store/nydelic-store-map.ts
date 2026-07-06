import type { ObfuscatedStoreState as ObfuscatedStoreStateChores } from './nydelic-chores/types/obfuscated-store-state';
import type { StoreState as NydelicChoresState } from './nydelic-chores/types/store-state';
import type { StoreCommandMap as StoreCommandMapChores } from './nydelic-chores/types/store-command-map';
import type { ValidateStores } from '@nufs/common';

export type NydelicStores = ValidateStores<{
	'nydelic-chores': {
		state: NydelicChoresState;
		'obfuscated-state': ObfuscatedStoreStateChores;
		'command-map': StoreCommandMapChores;
		meta: {
			playerId: string | null;
			userId: string;
			storeId: string;
		};
		'validated-user': {
			username: string;
			id: string;
		};
		create: {
			payload: {};
			result: {};
		};
	};
}>;
