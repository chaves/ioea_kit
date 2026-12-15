import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// The former password-protected programme portal now lives in the common admin
// interface (/auth/manager/*), reserved to the superadmin role.
export const GET: RequestHandler = () => {
	redirect(301, '/auth/manager/presentations');
};
