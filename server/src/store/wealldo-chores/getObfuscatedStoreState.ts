import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { ObfuscatedStateMapper } from '@nufs/server';

/**
 * Chores carry no hidden information, so the obfuscated view is the full state.
 */
const getObfuscatedStoreState: ObfuscatedStateMapper<WealldoStores, 'wealldo-chores'> = ({
	state
}) => {
	return state;
};

export default getObfuscatedStoreState;
