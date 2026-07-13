import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import {
	mutAddCorkboardNote,
	mutUpdateCorkboardNote,
	mutDeleteCorkboardNote,
	mutAddCorkboardLink,
	mutUpdateCorkboardLink,
	mutDeleteCorkboardLink
} from '../mutators/mutCorkboard';

export const handleAddCorkboardNote = createCommandHandler<NydelicStores, 'nydelic-chores', 'add-corkboard-note'>(
	'add-corkboard-note',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		const noteId = uuid();
		mut(mutAddCorkboardNote, { noteId, content: commandData.content, playerId: userPlayerId as string });
		return { noteId };
	}
);

export const handleUpdateCorkboardNote = createCommandHandler<NydelicStores, 'nydelic-chores', 'update-corkboard-note'>(
	'update-corkboard-note',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		mut(mutUpdateCorkboardNote, { noteId: commandData.noteId, patch: commandData.patch, playerId: userPlayerId as string });
	}
);

export const handleDeleteCorkboardNote = createCommandHandler<NydelicStores, 'nydelic-chores', 'delete-corkboard-note'>(
	'delete-corkboard-note',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		mut(mutDeleteCorkboardNote, { noteId: commandData.noteId, playerId: userPlayerId as string });
	}
);

export const handleAddCorkboardLink = createCommandHandler<NydelicStores, 'nydelic-chores', 'add-corkboard-link'>(
	'add-corkboard-link',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		const linkId = uuid();
		mut(mutAddCorkboardLink, {
			linkId,
			title: commandData.title,
			url: commandData.url,
			color: commandData.color,
			playerId: userPlayerId as string
		});
		return { linkId };
	}
);

export const handleUpdateCorkboardLink = createCommandHandler<NydelicStores, 'nydelic-chores', 'update-corkboard-link'>(
	'update-corkboard-link',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		mut(mutUpdateCorkboardLink, { linkId: commandData.linkId, patch: commandData.patch, playerId: userPlayerId as string });
	}
);

export const handleDeleteCorkboardLink = createCommandHandler<NydelicStores, 'nydelic-chores', 'delete-corkboard-link'>(
	'delete-corkboard-link',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		mut(mutDeleteCorkboardLink, { linkId: commandData.linkId, playerId: userPlayerId as string });
	}
);
