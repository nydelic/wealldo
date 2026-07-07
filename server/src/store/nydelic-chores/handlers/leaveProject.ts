import { createCommandHandler } from '@nufs/server';
import { mutLeaveProject } from '../mutators/mutLeaveProject';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

export const leaveProject = createCommandHandler<
	NydelicStores,
	'nydelic-chores',
	'leave-project'
>('leave-project', async ({ mut, meta, state }) => {
	const userId = meta.userId;
    const playerId = Object.keys(state.current.player).find(id => state.current.player[id].user === userId);
    
    if (playerId) {
	    mut(mutLeaveProject, { playerId });
    }
});
