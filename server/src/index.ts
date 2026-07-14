'use strict';

import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { nydelicStoreControlMap } from './store/nydelic/nydelic-control-map';
import { setupWebPush } from './notifications/setupWebPush';
import { createNufsWsServer } from '@nufs/server';
import { startReminderWorker } from './notifications/reminderWorker';
import { startCleanupWorker } from './auth/cleanupWorker';
import { hooks } from './store/hooks';
import { WebSocketServer } from 'ws';
import { registerViteHmrServerRestart } from './vite-hmr-restart';

setupWebPush(
	import.meta.env.VITE_VAPID_CONTACT_EMAIL,
	import.meta.env.VITE_VAPID_PUBLIC_KEY,
	import.meta.env.VITE_VAPID_PRIVATE_KEY
);

// init on VITE_HOST AND PORT
// const corsOrigins = import.meta.env.VITE_CORS_ORIGINS.split(',');
const wss = new WebSocketServer({
	port: import.meta.env.VITE_PORT,
	host: import.meta.env.VITE_HOST
});

createNufsWsServer<NydelicStores>(wss, {
	controlMap: nydelicStoreControlMap,
	config: {
		'nydelic-chores': {
			enableImpersonation: import.meta.env.DEV
		}
	},
	hooks: hooks
});

startReminderWorker();
startCleanupWorker();

if (import.meta.env.DEV) {
	registerViteHmrServerRestart(wss);
}
