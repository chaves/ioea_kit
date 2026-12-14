import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { checkConfirmation, confirmSubscription } from '#lib/server/mailingList.js';
import { config } from '#lib/config.js';

// Opening the link only shows a button: mail scanners open links, people press buttons
export const load: PageServerLoad = async ({ url }) => {
	const check = checkConfirmation(url.searchParams);
	return check.ok
		? { valid: true as const, email: check.email, params: Object.fromEntries(url.searchParams) }
		: { valid: false as const, reason: check.reason };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const check = checkConfirmation(await request.formData());
		if (!check.ok) return fail(400, { error: check.reason });
		try {
			await confirmSubscription(check.email, check.name);
		} catch (e) {
			console.error('Mailing list: Mailjet subscription failed', e);
			return fail(500, {
				error: 'server',
				message: `Your subscription could not be recorded. Please try again later or write to ${config.emails.coordination}.`
			});
		}
		return { confirmed: true, email: check.email };
	}
};
