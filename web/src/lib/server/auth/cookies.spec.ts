import { describe, expect, it } from 'vitest';
import { safeRedirectPath } from './cookies.ts';

describe('safeRedirectPath', () => {
	it('keeps paths on this site', () => {
		expect(safeRedirectPath('/account?tab=1')).toBe('/account?tab=1');
	});

	it('falls back to / for anything else', () => {
		for (const target of [null, '', 'https://evil.test', '//evil.test', '/\\evil.test', 'account'])
			expect(safeRedirectPath(target)).toBe('/');
	});
});
