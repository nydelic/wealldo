import { createContext } from 'svelte';

export type SubscriptionsContext = {
	hasPushEnabledForSession: boolean;
};

const [subsCtxGetter, subsCtxSetter] = createContext<SubscriptionsContext>();

export const initSubscriptionsCtx = (ctx: SubscriptionsContext) => subsCtxSetter(ctx);
export const getSubscriptionsCtx = () => subsCtxGetter();
