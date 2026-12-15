import { spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

export function parsePort(raw, fallback) {
	if (!raw) return fallback;
	const parsed = Number(raw);
	if (!/^\d+$/.test(raw) || !Number.isSafeInteger(parsed) || parsed < 1 || parsed > 65535) {
		throw new Error(`Invalid port "${raw}". Expected an integer between 1 and 65535.`);
	}
	return parsed;
}

/**
 * Normalizes `ORIGIN` and reverse-proxy header env vars before loading `@sveltejs/adapter-node`.
 * Deletes empty `ORIGIN` values so adapter-node@6.0.1+ does not fail validation on `""`,
 * and avoids enabling `HOST_HEADER` unless an explicit `ORIGIN` or `TRUST_PROXY=true` is set.
 */
export function configureOriginEnv(env = process.env) {
	const rawOrigin = env.ORIGIN?.trim();
	let parsedOrigin = null;

	if (rawOrigin) {
		try {
			parsedOrigin = new URL(rawOrigin);
		} catch (error) {
			throw new Error(
				`Invalid ORIGIN "${rawOrigin}". Expected a valid http:// or https:// URL.`,
				{ cause: error }
			);
		}
		if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
			throw new Error(
				`Invalid ORIGIN "${rawOrigin}". Only http:// and https:// protocols are supported.`
			);
		}
		env.ORIGIN = parsedOrigin.origin;
	} else {
		delete env.ORIGIN;
	}

	const trustProxy = env.TRUST_PROXY === 'true';

	if (env.PROTOCOL_HEADER === undefined) {
		env.PROTOCOL_HEADER = 'x-forwarded-proto';
	}
	if ((parsedOrigin !== null || trustProxy) && env.HOST_HEADER === undefined) {
		env.HOST_HEADER = 'x-forwarded-host';
	}

	return { parsedOrigin, trustProxy };
}

/**
 * Enforces trusted forwarded headers per request before handing off to SvelteKit's handler.
 */
export function applyOriginHeaders(headers, { parsedOrigin, trustProxy }) {
	if (parsedOrigin) {
		headers['x-forwarded-proto'] = parsedOrigin.protocol.slice(0, -1);
		headers['x-forwarded-host'] = parsedOrigin.host;
	} else if (trustProxy) {
		if (!headers['x-forwarded-proto']) {
			headers['x-forwarded-proto'] = 'http';
		}
	} else {
		headers['x-forwarded-proto'] = 'http';
		delete headers['x-forwarded-host'];
	}
}

function runMigrations() {
	return new Promise((resolve, reject) => {
		const migrateScript = path.resolve(rootDir, 'server/dist/migrate.js');
		const child = spawn(process.execPath, [migrateScript], {
			cwd: rootDir,
			env: process.env,
			stdio: 'inherit'
		});

		child.on('error', reject);
		child.on('exit', (code, signal) => {
			if (code === 0) {
				resolve();
				return;
			}
			reject(
				new Error(
					signal
						? `Migration process terminated with signal ${signal}`
						: `Migration process exited with code ${code ?? 1}`
				)
			);
		});
	});
}

function waitForPort(targetHost, targetPort, child, timeoutMs = 15000) {
	return new Promise((resolve, reject) => {
		const deadline = Date.now() + timeoutMs;
		let settled = false;
		let timer = null;

		const cleanup = () => {
			if (timer) clearTimeout(timer);
			child.off('exit', onEarlyExit);
			child.off('error', onChildError);
		};

		const fail = (err) => {
			if (settled) return;
			settled = true;
			cleanup();
			reject(err);
		};

		const onEarlyExit = (code, signal) => {
			fail(
				new Error(
					signal
						? `WebSocket server exited prematurely on signal ${signal}`
						: `WebSocket server exited prematurely with code ${code ?? 1}`
				)
			);
		};

		const onChildError = (err) => fail(err);

		child.once('exit', onEarlyExit);
		child.once('error', onChildError);

		const probe = () => {
			if (settled) return;
			const socket = net.connect(targetPort, targetHost);
			socket.setTimeout(500);

			socket.once('connect', () => {
				socket.destroy();
				if (settled) return;
				settled = true;
				cleanup();
				resolve();
			});

			const retry = () => {
				socket.destroy();
				if (settled) return;
				if (Date.now() >= deadline) {
					fail(new Error(`Timed out waiting for WebSocket server on ${targetHost}:${targetPort}`));
					return;
				}
				timer = setTimeout(probe, 100);
			};

			socket.once('timeout', retry);
			socket.once('error', retry);
		};

		probe();
	});
}

async function main() {
	const host = process.env.HOST || '0.0.0.0';
	const port = parsePort(process.env.PORT, 3000);
	const serverHost = process.env.SERVER_HOST || '0.0.0.0';
	const serverPort = parsePort(process.env.SERVER_PORT, 3033);
	const originConfig = configureOriginEnv(process.env);

	if (process.env.SKIP_MIGRATIONS !== 'true') {
		await runMigrations();
	}

	const serverScript = path.resolve(rootDir, 'server/dist/index.js');
	const serverChild = spawn(process.execPath, [serverScript], {
		cwd: rootDir,
		env: {
			...process.env,
			SERVER_HOST: serverHost,
			SERVER_PORT: String(serverPort)
		},
		stdio: 'inherit'
	});

	let serverAlive = true;
	let shuttingDown = false;
	let httpServer = null;

	const shutdown = async (exitCode = 0) => {
		if (shuttingDown) return;
		shuttingDown = true;

		if (httpServer) {
			await new Promise((resolve) => {
				const forceTimer = setTimeout(() => {
					httpServer.closeAllConnections?.();
					resolve();
				}, 5000);
				httpServer.closeIdleConnections?.();
				httpServer.close(() => {
					clearTimeout(forceTimer);
					resolve();
				});
			});
		}

		if (serverAlive && serverChild.exitCode === null && serverChild.signalCode === null) {
			await new Promise((resolve) => {
				const killTimer = setTimeout(() => {
					serverChild.kill('SIGKILL');
					resolve();
				}, 5000);
				serverChild.once('exit', () => {
					clearTimeout(killTimer);
					resolve();
				});
				serverChild.kill('SIGTERM');
			});
		}

		process.exit(exitCode);
	};

	serverChild.on('exit', (code, signal) => {
		serverAlive = false;
		if (!shuttingDown) {
			console.error(
				signal
					? `[Entrypoint] WebSocket server exited unexpectedly on signal ${signal}`
					: `[Entrypoint] WebSocket server exited unexpectedly with code ${code ?? 1}`
			);
			void shutdown(code && code !== 0 ? code : 1);
		}
	});

	await waitForPort('127.0.0.1', serverPort, serverChild);

	const handlerUrl = pathToFileURL(path.resolve(rootDir, 'app/build/handler.js')).href;
	const { handler } = await import(handlerUrl);

	httpServer = http.createServer((req, res) => {
		const urlPath = (req.url || '/').split('?')[0];
		if ((req.method === 'GET' || req.method === 'HEAD') && urlPath === '/healthz') {
			res.statusCode = serverAlive ? 200 : 503;
			res.setHeader('content-type', 'application/json');
			res.end(
				req.method === 'HEAD'
					? undefined
					: JSON.stringify({ status: serverAlive ? 'ok' : 'unhealthy' })
			);
			return;
		}

		applyOriginHeaders(req.headers, originConfig);

		handler(req, res, () => {
			res.statusCode = 404;
			res.end();
		});
	});

	httpServer.on('upgrade', (req, socket, head) => {
		const upstream = net.connect(serverPort, '127.0.0.1');

		const destroyBoth = () => {
			if (!socket.destroyed) socket.destroy();
			if (!upstream.destroyed) upstream.destroy();
		};

		socket.on('error', destroyBoth);
		upstream.on('error', destroyBoth);

		upstream.on('connect', () => {
			const lines = [`${req.method || 'GET'} ${req.url || '/'} HTTP/${req.httpVersion || '1.1'}`];
			for (let i = 0; i < req.rawHeaders.length; i += 2) {
				lines.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
			}
			lines.push('', '');
			upstream.write(lines.join('\r\n'));
			if (head && head.length > 0) {
				upstream.write(head);
			}
			upstream.pipe(socket);
			socket.pipe(upstream);
		});

		socket.on('close', () => {
			if (!upstream.destroyed) upstream.destroy();
		});
		upstream.on('close', () => {
			if (!socket.destroyed) socket.destroy();
		});
	});

	await new Promise((resolve, reject) => {
		httpServer.once('error', reject);
		httpServer.listen({ host, port }, () => {
			httpServer.off('error', reject);
			console.log(
				`[Entrypoint] Wealldo listening on http://${host}:${port} (ws -> 127.0.0.1:${serverPort})`
			);
			resolve();
		});
	});

	process.on('SIGTERM', () => {
		void shutdown(0);
	});
	process.on('SIGINT', () => {
		void shutdown(0);
	});
}

const isMain =
	process.argv[1] !== undefined &&
	path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	main().catch((error) => {
		console.error('[Entrypoint] Fatal startup error:', error);
		process.exit(1);
	});
}
