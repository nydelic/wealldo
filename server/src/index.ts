'use strict';

import { registerViteHmrServerRestart } from './vite-hmr-restart';

import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { nydelicStoreControlMap } from './store/nydelic/nydelic-control-map';
import { setupWebPush } from '$shared/notifications/setupWebPush';
import { createNufsSocketIoServer } from '@nufs/server';
import { startReminderWorker } from './notifications/reminderWorker';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { sendNotification } from './notifications/sendNotification';
import { syncChoreReminders } from './store/nydelic-chores/sideEffects/syncChoreReminders';
import { hooks } from './store/hooks';

setupWebPush(
	import.meta.env.VITE_VAPID_CONTACT_EMAIL,
	import.meta.env.VITE_VAPID_PUBLIC_KEY,
	import.meta.env.VITE_VAPID_PRIVATE_KEY
);

const { server, io, start } = createNufsSocketIoServer<NydelicStores>(
	import.meta.env.VITE_PORT,
	import.meta.env.VITE_HOST,
	import.meta.env.VITE_CORS_ORIGINS.split(','),
	{
		controlMap: nydelicStoreControlMap,
		config: {
			'nydelic-chores': {
				todo: 'configs'
			}
		},
		hooks: hooks
	}
);

start();
startReminderWorker();

if (import.meta.env.DEV) {
	registerViteHmrServerRestart(io, server);
}
