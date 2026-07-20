import { createContext } from 'svelte';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { StoreContextContainer } from '@nufs/client-svelte';

const [storeCtxGetter, storeCtxSetter] = createContext<
	StoreContextContainer<
		WealldoStores,
		'wealldo-project',
		{
			userId: string;
		}
	>
>();

export const initStoreCtx = () => storeCtxSetter(new StoreContextContainer('wealldo-project'));
export const getStoreCtx = () => storeCtxGetter();
