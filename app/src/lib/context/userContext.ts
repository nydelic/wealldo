import { createContext } from 'svelte';

export type UserContext = {
	username: string;
	email: string;
	id: string;
};

const [userCtxGetter, userCtxSetter] = createContext<UserContext>();

export const initUserCtx = (userContext: UserContext) => userCtxSetter(userContext);
export const getUserCtx = () => userCtxGetter();
