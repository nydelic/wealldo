'use strict';

import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { nydelicStoreControlMap } from './store/nydelic/nydelic-control-map';
import { setupWebPush } from '$shared/notifications/setupWebPush';
import { createNufsWsServer } from '@nufs/server';
import { startReminderWorker } from './notifications/reminderWorker';
import { hooks } from './store/hooks';
import { WebSocketServer } from 'ws';

setupWebPush(
	import.meta.env.VITE_VAPID_CONTACT_EMAIL,
	import.meta.env.VITE_VAPID_PUBLIC_KEY,
	import.meta.env.VITE_VAPID_PRIVATE_KEY
);

// init on VITE_HOST AND PORT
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

// start server:
wss.on('listening', () => {
	console.log(
		`WebSocket server is listening on ws://${import.meta.env.VITE_HOST}:${import.meta.env.VITE_PORT}`
	);
});

// const { server, io, start } = createNufsWsServer<NydelicStores>(
// 	import.meta.env.VITE_PORT,
// 	import.meta.env.VITE_HOST,
// 	import.meta.env.VITE_CORS_ORIGINS.split(','),
// 	{
// 		controlMap: nydelicStoreControlMap,
// 		config: {
// 			'nydelic-chores': {
// 				enableImpersonation: import.meta.env.DEV
// 			}
// 		},
// 		hooks: hooks
// 	}
// );

// start();
startReminderWorker();

// if (import.meta.env.DEV) {
// 	registerViteHmrServerRestart(io, server);
// }
