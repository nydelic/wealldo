import { createCommandHandler } from '@nufs/server';
import { mutResetOverdueStats } from '../mutators/mutResetOverdueStats';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';

export const resetOverdueStats = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'reset-overdue-stats'
>('reset-overdue-stats', async ({ validateCommand, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));

	mut(mutResetOverdueStats, { resetBy: userPlayerId as string });
});
