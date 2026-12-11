import { error, redirect } from '@sveltejs/kit';
import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { backupPendingInBackground } from '#lib/server/backup/index.ts';
import { deleteSessionCookie, SESSION_COOKIE, setSessionCookie } from '#lib/server/auth/cookies.ts';
import { validateSessionToken } from '#lib/server/auth/sessions.ts';
import { getDb } from '#lib/server/db/index.ts';
import { canonicalRedirect } from '#lib/server/canonical-host.ts';
import { CANONICAL_HOST } from '$app/env/private';

/** On start, retry photo backups that failed before the app last stopped. */
export const init: ServerInit = () => {
	void backupPendingInBackground();
};

/** Paths that work without logging in. Everything else requires a session. */
function isPublicPath(pathname: string): boolean {
	return (
		pathname === '/login' ||
		pathname === '/forgot-password' ||
		pathname === '/healthz' ||
		pathname.startsWith('/reset-password/')
	);
}

export const handle: Handle = async ({ event, resolve }) => {
	const canonical = canonicalRedirect(
		CANONICAL_HOST,
		event.request.headers.get('host'),
		event.url.pathname,
		event.url.search
	);
	// 308 keeps the method, so a form posted to the old address still arrives.
	if (canonical) redirect(308, canonical);

	event.locals.user = null;
	event.locals.sessionToken = null;

	const token = event.cookies.get(SESSION_COOKIE);
	if (token) {
		const session = validateSessionToken(getDb(), token);
		if (session) {
			event.locals.user = session.user;
			event.locals.sessionToken = token;
			if (session.renewed) setSessionCookie(event.cookies, token, session.expiresAt);
		} else {
			deleteSessionCookie(event.cookies);
		}
	}

	if (!event.locals.user && !isPublicPath(event.url.pathname)) {
		if (event.request.method === 'GET' || event.request.method === 'HEAD') {
			const target = event.url.pathname + event.url.search;
			redirect(303, target === '/' ? '/login' : `/login?redirectTo=${encodeURIComponent(target)}`);
		}
		error(401, 'Please log in.');
	}

	const response = await resolve(event);
	response.headers.set('x-frame-options', 'DENY');
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'same-origin');
	return response;
};
