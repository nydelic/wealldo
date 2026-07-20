import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const isPlayerJoined = (playerId: string | null) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		if (!playerId || !stateDraft.player[playerId]) {
			throw new CommandValidationError('You must join the project before performing this action.');
		}
	});
