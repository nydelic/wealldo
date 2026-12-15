'use strict';

import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { db } from './database/db';
import { getServerEnv } from './env';
import { wealldoStoreControlMap } from './store/wealldo/wealldo-control-map';
import { setupWebPush } from './notifications/setupWebPush';
import { createNufsWsServer } from '@nufs/server';
import { startReminderWorker } from './notifications/reminderWorker';
import { startCleanupWorker } from './auth/cleanupWorker';
import { hooks } from './store/hooks';
import { WebSocketServer } from 'ws';
import { registerViteHmrServerRestart } from './vite-hmr-restart';

const env = getServerEnv();
if (!env.jwtSecret) {
	throw new Error('JWT_SECRET or VITE_JWT_SECRET must be defined');
}

setupWebPush(env.vapidContactEmail, env.vapidPublicKey, env.vapidPrivateKey);

const wss = new WebSocketServer({
	port: env.port,
	host: env.host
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
	void registerViteHmrServerRestart(wss);
}

let shuttingDown = false;

async function shutdown(signal: NodeJS.Signals) {
	if (shuttingDown) return;
	shuttingDown = true;
	console.log(`[Server] Received ${signal}, shutting down...`);
	await new Promise<void>((resolve) => {
		wss.close(() => resolve());
		for (const client of wss.clients) {
			client.terminate();
		}
	});
	await db.destroy();
	process.exit(0);
}

process.on('SIGTERM', () => {
	void shutdown('SIGTERM');
});
process.on('SIGINT', () => {
	void shutdown('SIGINT');
});
