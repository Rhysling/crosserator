import { describe, expect, it } from 'vitest';
import { escapeLike, parseIdList } from './sql.ts';

describe('parseIdList', () => {
	it('parses group_concat output', () => {
		expect(parseIdList('3,7,9')).toEqual([3, 7, 9]);
		expect(parseIdList(null)).toEqual([]);
		expect(parseIdList('')).toEqual([]);
	});
});

describe('escapeLike', () => {
	it('escapes LIKE wildcards and the escape character', () => {
		expect(escapeLike('50%_a\\b')).toBe('50\\%\\_a\\\\b');
	});
});
