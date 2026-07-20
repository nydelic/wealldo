import { createCommandHandler } from '@nufs/server';
import { mutLeaveProject } from '../mutators/mutLeaveProject';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const leaveProject = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'leave-project'
>('leave-project', async ({ mut, meta, state }) => {
	const userId = meta.userId;
    const playerId = Object.keys(state.current.player).find(id => state.current.player[id].user === userId);
    
    if (playerId) {
	    mut(mutLeaveProject, { playerId });
    }
});
