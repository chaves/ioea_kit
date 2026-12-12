import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { sendEmail, newsletterSignupNotificationEmail } from '#lib/server/email.js';
import { config } from '#lib/config.js';
import { checkSignup } from '#lib/server/signupGuard.js';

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
		const verdict = checkSignup(event, formData, email);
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

		// The list is kept by the coordination: each sign-up is sent to them by email.
		// Nothing is stored on the website.
		const sent = await sendEmail(newsletterSignupNotificationEmail({ email, firstName, lastName }), {
			mustSucceed: true
		});
		if (!sent) {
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
