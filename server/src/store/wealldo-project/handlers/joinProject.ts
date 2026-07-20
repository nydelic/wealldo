import { createCommandHandler } from '@nufs/server';
import { mutJoinProject } from '../mutators/mutJoinProject';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const joinProject = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'join-project'
>('join-project', async ({ commandData, mut, meta, state }) => {
	const userId = meta.userId;
    let playerId = Object.keys(state.current.player).find(id => state.current.player[id].user === userId);
    if (!playerId) {
        const count = Object.keys(state.current.player).length;
        playerId = `player-${count + 1}`;
        while (state.current.player[playerId]) {
            playerId = `player-${Math.floor(Math.random() * 1000)}`;
        }
    }

	mut(mutJoinProject, { playerId, userId, nickname: commandData.nickname });
});
