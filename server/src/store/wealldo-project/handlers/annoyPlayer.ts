import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isExistingChore } from '../validators/isExistingChore';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
import { mutAnnoyPlayer } from '../mutators/mutAnnoyPlayer';

export const annoyPlayer = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'annoy-player'
>('annoy-player', async ({ validateCommand, commandData, mut, state, meta }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExistingChore(commandData.choreId));

	const targetPlayerId = commandData.targetPlayerId;
	const chore = state.current.choreDefinitions[commandData.choreId];
	const targetPlayer = state.current.player[targetPlayerId];

	if (!targetPlayer) {
		throw new Error('Target player not found in store.');
	}

	mut(mutAnnoyPlayer, {
		id: uuid(),
		kind: 'annoy',
		actorPlayerId: userPlayerId as string,
		targetPlayerId,
		choreId: commandData.choreId,
		timestamp: Date.now()
	});

});
