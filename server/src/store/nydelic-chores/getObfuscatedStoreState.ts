import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { ObfuscatedStateMapper } from '@nufs/server';

/**
 * Chores carry no hidden information, so the obfuscated view is the full state.
 */
const getObfuscatedStoreState: ObfuscatedStateMapper<NydelicStores, 'nydelic-chores'> = ({
	state
}) => {
	return state;
};

export default getObfuscatedStoreState;
