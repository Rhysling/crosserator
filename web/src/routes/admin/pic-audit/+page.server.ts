import { error } from '@sveltejs/kit';
import { getDb } from '#lib/server/db/index.ts';
import { auditPhotos, rebuildMissingThumbs, type AuditView } from '#lib/server/photos/audit.ts';
import { photoRoot } from '#lib/server/photos/index.ts';
import { listUsers } from '#lib/server/users.ts';
import type { Actions, PageServerLoad } from './$types';

// Every user is an admin, so any logged-in user can audit every user's photos.

const VIEWS: AuditView[] = ['problems', 'notBackedUp', 'all'];

function readFilter(url: URL) {
	const user = Number(url.searchParams.get('user'));
	const view = url.searchParams.get('view') as AuditView;
	return {
		userId: Number.isInteger(user) && user > 0 ? user : 0,
		view: VIEWS.includes(view) ? view : 'problems'
	};
}

export const load: PageServerLoad = ({ locals, url }) => {
	const me = locals.user ?? error(401);
	const filter = readFilter(url);
	return {
		filter,
		currentUserId: me.id,
		users: listUsers(getDb()).map((u) => ({ id: u.id, displayName: u.displayName })),
		audit: auditPhotos(getDb(), photoRoot(), filter.userId, filter.view)
	};
};

export const actions: Actions = {
	rebuildThumbs: async ({ locals, url }) => {
		if (!locals.user) error(401);
		const result = await rebuildMissingThumbs(getDb(), photoRoot(), readFilter(url).userId);
		return { rebuilt: result.rebuilt, failed: result.failed };
	}
};
