import { createContext } from 'svelte';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { StoreContextContainer } from '@nufs/client-svelte';

const [storeCtxGetter, storeCtxSetter] = createContext<
	StoreContextContainer<
		WealldoStores,
		'wealldo-chores',
		{
			userId: string;
		}
	>
>();

export const initStoreCtx = () => storeCtxSetter(new StoreContextContainer('wealldo-chores'));
export const getStoreCtx = () => storeCtxGetter();
