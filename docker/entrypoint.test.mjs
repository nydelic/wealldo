import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applyOriginHeaders, configureOriginEnv, parsePort } from './entrypoint.mjs';

describe('parsePort', () => {
	it('returns fallback when raw is empty or undefined', () => {
		assert.equal(parsePort(undefined, 3000), 3000);
		assert.equal(parsePort('', 3033), 3033);
	});

	it('parses valid integer port strings', () => {
		assert.equal(parsePort('1', 3000), 1);
		assert.equal(parsePort('3000', 3000), 3000);
		assert.equal(parsePort('65535', 3000), 65535);
	});

	for (const badPort of ['0', '-1', '65536', 'abc', '3.14']) {
		it(`rejects invalid port "${badPort}"`, () => {
			assert.throws(() => parsePort(badPort, 3000), /Invalid port/);
		});
	}
});

describe('configureOriginEnv & applyOriginHeaders', () => {
	it('deletes empty ORIGIN, enables PROTOCOL_HEADER, leaves HOST_HEADER unset, and strips spoofed headers by default', () => {
		const env = { ORIGIN: '   ' };
		const config = configureOriginEnv(env);

		assert.equal('ORIGIN' in env, false);
		assert.equal(env.PROTOCOL_HEADER, 'x-forwarded-proto');
		assert.equal('HOST_HEADER' in env, false);
		assert.equal(config.parsedOrigin, null);
		assert.equal(config.trustProxy, false);

		const headers = {
			host: 'localhost:3000',
			'x-forwarded-proto': 'https',
			'x-forwarded-host': 'evil.com'
		};
		applyOriginHeaders(headers, config);

		assert.equal(headers['x-forwarded-proto'], 'http');
		assert.equal('x-forwarded-host' in headers, false);
		assert.equal(headers.host, 'localhost:3000');
	});

	it('normalizes ORIGIN, configures forwarded headers, and overwrites spoofed request headers', () => {
		const env = { ORIGIN: ' https://wealldo.example.com/some/path ' };
		const config = configureOriginEnv(env);

		assert.equal(env.ORIGIN, 'https://wealldo.example.com');
		assert.equal(env.PROTOCOL_HEADER, 'x-forwarded-proto');
		assert.equal(env.HOST_HEADER, 'x-forwarded-host');
		assert.equal(config.parsedOrigin?.origin, 'https://wealldo.example.com');

		const headers = {
			host: 'internal:3000',
			'x-forwarded-proto': 'http',
			'x-forwarded-host': 'evil.com'
		};
		applyOriginHeaders(headers, config);

		assert.equal(headers['x-forwarded-proto'], 'https');
		assert.equal(headers['x-forwarded-host'], 'wealldo.example.com');
	});

	it('rejects non-HTTP(S) and invalid ORIGIN values', () => {
		assert.throws(
			() => configureOriginEnv({ ORIGIN: 'ftp://example.com' }),
			/Only http:\/\/ and https:\/\//
		);
		assert.throws(() => configureOriginEnv({ ORIGIN: 'not-a-url' }), /Invalid ORIGIN/);
	});

	it('preserves proxy headers when TRUST_PROXY=true without ORIGIN and defaults missing proto to http', () => {
		const env = { ORIGIN: '', TRUST_PROXY: 'true' };
		const config = configureOriginEnv(env);

		assert.equal('ORIGIN' in env, false);
		assert.equal(env.PROTOCOL_HEADER, 'x-forwarded-proto');
		assert.equal(env.HOST_HEADER, 'x-forwarded-host');
		assert.equal(config.trustProxy, true);

		const proxyHeaders = {
			'x-forwarded-proto': 'https',
			'x-forwarded-host': 'app.example.com'
		};
		applyOriginHeaders(proxyHeaders, config);
		assert.equal(proxyHeaders['x-forwarded-proto'], 'https');
		assert.equal(proxyHeaders['x-forwarded-host'], 'app.example.com');

		const missingProtoHeaders = {
			'x-forwarded-host': 'app.example.com'
		};
		applyOriginHeaders(missingProtoHeaders, config);
		assert.equal(missingProtoHeaders['x-forwarded-proto'], 'http');
		assert.equal(missingProtoHeaders['x-forwarded-host'], 'app.example.com');
	});
});
