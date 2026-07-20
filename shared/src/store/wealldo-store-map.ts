import type { ObfuscatedStoreState as ObfuscatedStoreStateChores } from './wealldo-project/types/obfuscated-store-state';
import type { StoreState as WealldoProjectState } from './wealldo-project/types/store-state';
import type { StoreCommandMap as StoreCommandMapChores } from './wealldo-project/types/store-command-map';
import type { ValidateStores } from '@nufs/common';

export type WealldoStores = ValidateStores<{
	'wealldo-project': {
		state: WealldoProjectState;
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
