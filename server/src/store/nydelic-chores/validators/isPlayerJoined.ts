import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

export const isPlayerJoined = (playerId: string | null) =>
	createCommandValidator<NydelicStores, 'nydelic-chores'>(() => {
		if (!playerId) {
			throw new CommandValidationError('You must join the project before performing this action.');
		}
	});
