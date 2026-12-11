import { describe, expect, it } from 'vitest';
import { canonicalRedirect } from './canonical-host.ts';

describe('canonicalRedirect', () => {
	it('does nothing until CANONICAL_HOST is set', () => {
		expect(canonicalRedirect(undefined, 'crosserator.fly.dev', '/', '')).toBeNull();
		expect(canonicalRedirect('', 'www.crosserator.com', '/', '')).toBeNull();
	});

	it('serves the canonical host, in any case and with a port', () => {
		expect(canonicalRedirect('crosserator.com', 'crosserator.com', '/plants/1', '')).toBeNull();
		expect(canonicalRedirect('crosserator.com', 'Crosserator.COM:443', '/', '')).toBeNull();
	});

	it('redirects other hosts, keeping the path and query', () => {
		expect(canonicalRedirect('crosserator.com', 'www.crosserator.com', '/', '')).toBe(
			'https://crosserator.com/'
		);
		expect(
			canonicalRedirect('crosserator.com', 'crosserator.fly.dev', '/', '?genus=2&name=Ab')
		).toBe('https://crosserator.com/?genus=2&name=Ab');
	});

	it('always serves the health check', () => {
		expect(canonicalRedirect('crosserator.com', '172.19.0.2:3000', '/healthz', '')).toBeNull();
	});
});
