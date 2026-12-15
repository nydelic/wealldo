import { createMutator } from '@nufs/server';
import type { AnnoyEvent } from '$shared/store/wealldo-project/types/history';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const mutAnnoyPlayer = createMutator<WealldoStores, 'wealldo-project', AnnoyEvent>(
	({ stateDraft }, event) => {
		stateDraft.history.push(event);
	}
);
