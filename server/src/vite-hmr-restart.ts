import { WebSocketServer } from 'ws';

function stopWsServer(wss: WebSocketServer) {
	wss.close();
}

export async function registerViteHmrServerRestart(wss: WebSocketServer) {
	if (import.meta.hot) await import.meta.hot.data.stopping;
	if (import.meta.hot) {
		let reload = () => (
			console.info('Performing an HMR reload...'),
			stopWsServer(wss)
		);
		import.meta.hot.on('vite:beforeFullReload', () => {
			const stopping = reload();
			reload = () => Promise.resolve();
			if (import.meta.hot) import.meta.hot.data.stopping = stopping;
		});
	}
}
