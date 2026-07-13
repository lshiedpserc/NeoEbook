import { validateSessionToken } from '$lib/server/auth';
import type { Handle } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const sessionToken = event.cookies.get('session');

	if (!sessionToken) {
		event.locals.user = null;
		event.locals.session = null;
	} else {
		const { session, user } = await validateSessionToken(sessionToken);
		event.locals.session = session;
		event.locals.user = user;

		if (!session) {
			event.cookies.delete('session', { path: '/' });
		}
	}

	const isAuthRoute = event.url.pathname.startsWith('/login') || event.url.pathname.startsWith('/register');

	if (!event.locals.user && !isAuthRoute) {
		redirect(302, '/login');
	}

	if (event.locals.user && isAuthRoute) {
		redirect(302, '/');
	}

	return resolve(event);
};
