import { createCommandHandler } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isValidTimezone } from '../validators/isValidTimezone';
import { mutUpdateTimezone } from '../mutators/mutUpdateTimezone';

export const updateTimezone = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'update-timezone'
>('update-timezone', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isValidTimezone(commandData.timezone));

	mut(mutUpdateTimezone, {
		timezone: commandData.timezone,
		actorId: userPlayerId as string
	});
});
