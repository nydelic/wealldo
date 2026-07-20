'use strict';

import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { wealldoStoreControlMap } from './store/wealldo/wealldo-control-map';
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

createNufsWsServer<WealldoStores>(wss, {
	controlMap: wealldoStoreControlMap,
	config: {
		'wealldo-project': {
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
