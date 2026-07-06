import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import { sendNotification } from '$server/notifications/sendNotification';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isExistingChore } from '../validators/isExistingChore';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { mutAnnoyPlayer } from '../mutators/mutAnnoyPlayer';

export const annoyPlayer = createCommandHandler<
	NydelicStores,
	'nydelic-chores',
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

	// Send push notification as a side effect
	try {
		await sendNotification(
			targetPlayer.user,
			'🚨 DO YOUR CHORE!',
			`Time is up for "${chore.name}"! Do it now! 😡`
		);
	} catch (error) {
		console.error('Failed to send annoy notification:', error);
	}
});
