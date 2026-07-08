import { createContext } from 'svelte';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { StoreContextContainer } from '@nufs/client-svelte';

const [storeCtxGetter, storeCtxSetter] = createContext<
	StoreContextContainer<
		NydelicStores,
		'nydelic-chores',
		{
			userId: string;
		}
	>
>();

export const initStoreCtx = () => storeCtxSetter(new StoreContextContainer('nydelic-chores'));
export const getStoreCtx = () => storeCtxGetter();
