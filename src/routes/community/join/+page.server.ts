import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { sendConfirmationEmail } from '#lib/server/mailingList.js';
import { config } from '#lib/config.js';
import { checkSignup, releaseSignup } from '#lib/server/signupGuard.js';

export const load: PageServerLoad = async () => {
	// Time the form was displayed: a robot sends it at once
	return { renderedAt: Date.now() };
};

export const actions: Actions = {
	default: async (event) => {
		const { request } = event;
		const formData = await request.formData();
		const email = formData.get('email')?.toString().trim().toLowerCase() ?? '';
		const firstName = formData.get('first_name')?.toString().trim() ?? '';
		const lastName = formData.get('last_name')?.toString().trim() ?? '';

		if (!email) {
			return fail(400, { error: 'Email is required', email, firstName, lastName });
		}

		// Validate email format
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email) || email.length > 255) {
			return fail(400, { error: 'Invalid email format', email, firstName, lastName });
		}

		if (firstName.length > 100 || lastName.length > 100) {
			return fail(400, { error: 'Names must not exceed 100 characters', email, firstName, lastName });
		}

		if (!formData.get('consent')) {
			return fail(400, {
				error: 'Please agree to receive information about IOEA',
				email,
				firstName,
				lastName
			});
		}

		// Robots get the same answer as people, so they learn nothing; no email is sent
		const now = Date.now();
		const verdict = checkSignup(event, formData, email, now);
		if (verdict === 'bot') {
			console.warn('Mailing list: sign-up ignored (robot check)');
			return { success: true };
		}
		if (verdict === 'too-many') {
			console.warn('Mailing list: sign-up refused (rate limit)');
			return fail(429, {
				error: `Too many sign-ups in a short time. Please try again in an hour, or write to ${config.emails.coordination}.`,
				email,
				firstName,
				lastName
			});
		}

		// Double opt-in: the address joins the Mailjet list only after the person confirms
		try {
			await sendConfirmationEmail(email, [firstName, lastName].filter(Boolean).join(' '));
		} catch (e) {
			console.error('Mailing list: confirmation email failed', e);
			releaseSignup(event, email, now);
			return fail(500, {
				error: `Your subscription could not be recorded. Please try again later or write to ${config.emails.coordination}.`,
				email,
				firstName,
				lastName
			});
		}

		return { success: true };
	}
};
