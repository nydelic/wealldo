import { createCommandHandler } from '@nufs/server';
import { mutLeaveProject } from '../mutators/mutLeaveProject';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { db } from '$server/database/db';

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

    await db
        .deleteFrom('user_store')
        .where('user_id', '=', userId)
        .where('store_id', '=', meta.storeId)
        .execute();
});
