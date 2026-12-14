import type { Handle, HandleServerError, ServerInit } from '@sveltejs/kit/hooks';
import { dev } from '$app/env';
import { startQueue } from '#lib/server/mailingList.js';
import { getSession } from '#lib/server/auth.js';

// Prevent unhandled DB/async errors from crashing the Node.js process on AlwaysData
if (!(globalThis as Record<string, unknown>).__errorHandlersRegistered) {
	(globalThis as Record<string, unknown>).__errorHandlersRegistered = true;

	process.on('uncaughtException', (err) => {
		console.error('[process] uncaughtException:', err);
	});

	process.on('unhandledRejection', (reason) => {
		console.error('[process] unhandledRejection:', reason);
	});
}

export const handleError: HandleServerError = ({ kind, error, event }) => {
	// Kit 3 also routes app/framework errors (e.g. 404) here: keep their status and message
	if (kind !== 'unknown') return;
	console.error('[handleError]', event.url.pathname, error);
	return { message: 'Internal error' };
};

export const handle: Handle = async ({ event, resolve }) => {
	// Get session from cookies
	event.locals.session = await getSession(event.cookies);

	// Public pages are set one step larger for reading (html.site in app.css);
	// the admin, student and program-admin portals keep their denser scale
	const isPublic = !/^\/(auth|students|program-admin)(\/|$)/.test(event.url.pathname);
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => (isPublic ? html.replace('<html lang="en">', '<html lang="en" class="site">') : html)
	});

	return response;
};


/** Mailing-list jobs left waiting for Mailjet before the restart are tried again. */
export const init: ServerInit = () => {
	if (!dev) startQueue();
};
