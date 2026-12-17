import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { v4 as uuid } from 'uuid';

interface MutUpdateTimezoneArgs {
	timezone: string;
	actorId: string;
}

/**
 * Updates the household timezone and appends a history entry when changed.
 */
export const mutUpdateTimezone = createMutator<
	WealldoStores,
	'wealldo-project',
	MutUpdateTimezoneArgs
>(({ stateDraft }, { timezone, actorId }) => {
	if (stateDraft.timezone === timezone) return;

	stateDraft.timezone = timezone;
	stateDraft.history.push({
		id: uuid(),
		kind: 'timezone-update',
		playerId: actorId,
		timezone,
		timestamp: Date.now()
	});
});
