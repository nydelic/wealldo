import type { ObfuscatedStoreState as ObfuscatedStoreStateChores } from './wealldo-chores/types/obfuscated-store-state';
import type { StoreState as WealldoChoresState } from './wealldo-chores/types/store-state';
import type { StoreCommandMap as StoreCommandMapChores } from './wealldo-chores/types/store-command-map';
import type { ValidateStores } from '@nufs/common';

export type WealldoStores = ValidateStores<{
	'wealldo-chores': {
		state: WealldoChoresState;
		'obfuscated-state': ObfuscatedStoreStateChores;
		'command-map': StoreCommandMapChores;
		meta: {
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
