import { createMutator } from '@nufs/server';
import type { AnnoyEvent } from '$shared/store/wealldo-chores/types/history';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const mutAnnoyPlayer = createMutator<
	WealldoStores,
	'wealldo-chores',
	AnnoyEvent
>(({ stateDraft }, event) => {
	stateDraft.history.push(event);
});
