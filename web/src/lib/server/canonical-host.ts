// One address for the site. After cutover CANONICAL_HOST is crosserator.com, and requests for
// any other host (www.crosserator.com, crosserator.fly.dev) are redirected there. That also
// keeps form posts working: they are only accepted from ORIGIN.

/**
 * The URL to redirect to, or null to serve the request. `host` is the request's Host header.
 * The health check is always served, since Fly calls it by the machine's own address.
 */
export function canonicalRedirect(
	canonicalHost: string | undefined,
	host: string | null,
	pathname: string,
	search: string
): string | null {
	if (!canonicalHost || !host || pathname === '/healthz') return null;
	const hostname = host.toLowerCase().replace(/:\d+$/, '');
	if (hostname === canonicalHost.toLowerCase()) return null;
	return `https://${canonicalHost}${pathname}${search}`;
}
