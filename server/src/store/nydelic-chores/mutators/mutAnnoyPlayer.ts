import { createMutator } from '@nufs/server';
import type { AnnoyEvent } from '$shared/store/nydelic-chores/types/history';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

export const mutAnnoyPlayer = createMutator<
	NydelicStores,
	'nydelic-chores',
	AnnoyEvent
>(({ stateDraft }, event) => {
	stateDraft.history.push(event);
});
