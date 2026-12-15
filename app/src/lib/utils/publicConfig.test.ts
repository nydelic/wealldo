import { describe, expect, it } from 'vitest';
import { hasImprintConfig, normalizeBaseUrl, parseAddressLines } from './publicConfig';

describe('normalizeBaseUrl', () => {
	it('normalizes valid http/https configured URLs without trailing slashes', () => {
		expect(normalizeBaseUrl('https://wealldo.app/', 'http://localhost:3000')).toBe(
			'https://wealldo.app'
		);
		expect(normalizeBaseUrl(' https://example.com/app/ ', 'http://localhost:3000')).toBe(
			'https://example.com/app'
		);
	});

	it('falls back to request origin when configuredUrl is empty or invalid', () => {
		expect(normalizeBaseUrl('', 'http://localhost:3000/')).toBe('http://localhost:3000');
		expect(normalizeBaseUrl('not-a-url', 'https://selfhosted.local:8443/')).toBe(
			'https://selfhosted.local:8443'
		);
		expect(normalizeBaseUrl('javascript:alert(1)', 'https://selfhosted.local')).toBe(
			'https://selfhosted.local'
		);
	});
});

describe('parseAddressLines', () => {
	it('handles escaped \\n sequences and real newlines while trimming empty lines', () => {
		expect(parseAddressLines('Line 1\\n  Line 2  \\n\\nLine 3')).toEqual([
			'Line 1',
			'Line 2',
			'Line 3'
		]);
		expect(parseAddressLines('Line A\r\nLine B\n\n')).toEqual(['Line A', 'Line B']);
		expect(parseAddressLines('   ')).toEqual([]);
	});
});

describe('hasImprintConfig', () => {
	it('returns false when all imprint fields are blank and true when any is populated', () => {
		expect(hasImprintConfig({ entity: '', address: '  ', email: '' })).toBe(false);
		expect(hasImprintConfig({ entity: 'Acme', address: '', email: '' })).toBe(true);
		expect(hasImprintConfig({ entity: '', address: 'Street 1\\nCity', email: '' })).toBe(true);
		expect(hasImprintConfig({ entity: '', address: '', email: 'ops@example.com' })).toBe(true);
	});
});
