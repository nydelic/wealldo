'use strict';

import { registerViteHmrServerRestart } from './vite-hmr-restart';

import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { nydelicStoreControlMap } from './store/nydelic/nydelic-control-map';
import { registerWebPush } from './notifications/registerWebPush';
import { createNufsSocketIoServer } from '@nufs/server';

registerWebPush();

const { server, io, start } = createNufsSocketIoServer<NydelicStores>(
	import.meta.env.VITE_PORT,
	import.meta.env.VITE_CORS_ORIGINS.split(','),
	{
		controlMap: nydelicStoreControlMap,
		config: {
			'nydelic-chores': {
				todo: 'configs'
			}
		}
	}
);

start();

if (import.meta.env.DEV) {
	registerViteHmrServerRestart(io, server);
}
