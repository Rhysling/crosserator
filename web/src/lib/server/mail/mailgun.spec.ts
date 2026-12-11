import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { passwordResetEmail, sendEmail } from './mailgun.ts';

const email = { to: 'ann@example.test', subject: 'Hello', text: 'Body' };
const config = { apiKey: 'key-123', domain: 'mg.example.test', from: 'App <noreply@example.test>' };

describe('sendEmail', () => {
	it('posts to the Mailgun US API with basic auth', async () => {
		const fetchFn = vi.fn(() => Promise.resolve(new Response('{}', { status: 200 })));
		await sendEmail(config, email, fetchFn);

		expect(fetchFn).toHaveBeenCalledOnce();
		const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
		expect(url).toBe('https://api.mailgun.net/v3/mg.example.test/messages');
		expect((init.headers as Record<string, string>).authorization).toBe(
			'Basic ' + Buffer.from('api:key-123').toString('base64')
		);
		const body = init.body as URLSearchParams;
		expect(Object.fromEntries(body)).toEqual({
			from: 'App <noreply@example.test>',
			to: 'ann@example.test',
			subject: 'Hello',
			text: 'Body'
		});
	});

	it('throws when Mailgun rejects the message', async () => {
		const fetchFn = vi.fn(() => Promise.resolve(new Response('Forbidden', { status: 401 })));
		await expect(sendEmail(config, email, fetchFn)).rejects.toThrow(/401/);
	});

	it('writes to the outbox folder instead of sending, when configured', async () => {
		const outboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'outbox-'));
		const fetchFn = vi.fn();
		await sendEmail({ ...config, outboxDir }, email, fetchFn);

		expect(fetchFn).not.toHaveBeenCalled();
		const files = fs.readdirSync(outboxDir);
		expect(files).toHaveLength(1);
		expect(JSON.parse(fs.readFileSync(path.join(outboxDir, files[0]), 'utf8'))).toEqual(email);
		fs.rmSync(outboxDir, { recursive: true });
	});
});

describe('passwordResetEmail', () => {
	it('includes the link and the expiry', () => {
		const message = passwordResetEmail(
			'ann@example.test',
			'Ann',
			'https://x.test/reset-password/abc'
		);
		expect(message.to).toBe('ann@example.test');
		expect(message.text).toContain('https://x.test/reset-password/abc');
		expect(message.text).toContain('1 hour');
	});
});
