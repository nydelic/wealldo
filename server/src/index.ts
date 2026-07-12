'use strict';

import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { nydelicStoreControlMap } from './store/nydelic/nydelic-control-map';
import { setupWebPush } from '$shared/notifications/setupWebPush';
import { createNufsWsServer } from '@nufs/server';
import { startReminderWorker } from './notifications/reminderWorker';
import { hooks } from './store/hooks';
import { WebSocketServer } from 'ws';
import { registerViteHmrServerRestart } from './vite-hmr-restart';
import express from 'express';
import http from 'http';
import authRouter from './auth';

setupWebPush(
	import.meta.env.VITE_VAPID_CONTACT_EMAIL,
	import.meta.env.VITE_VAPID_PUBLIC_KEY,
	import.meta.env.VITE_VAPID_PRIVATE_KEY
);

// init on VITE_HOST AND PORT
// const corsOrigins = import.meta.env.VITE_CORS_ORIGINS.split(',');

const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);

const server = http.createServer(app);

const wss = new WebSocketServer({
	server
});

server.listen(Number(import.meta.env.VITE_PORT), import.meta.env.VITE_HOST, () => {
	console.log(`Server listening on ${import.meta.env.VITE_HOST}:${import.meta.env.VITE_PORT}`);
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

if (import.meta.env.DEV) {
	registerViteHmrServerRestart(wss);
}
