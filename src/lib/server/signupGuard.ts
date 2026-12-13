// Protection of the mailing-list form against robots.
// In June 2026 a robot sent 3,700 sign-ups in a month ("subscription bombing": real people's
// addresses typed into every form it finds). Each sign-up now sends an email to the
// coordination, so a robot must not get through. Three layers, all silent for the robot:
//   1. a honeypot field, invisible to people;
//   2. a minimum time between displaying the form and sending it;
//   3. limits per visitor IP, per email address, and for the whole site.
// Counters are in memory: they restart with the server, which is enough here.

import type { RequestEvent } from '@sveltejs/kit';
import { HONEYPOT_FIELD, RENDERED_AT_FIELD } from '#lib/call/signupFields.js';

const MIN_FILL_MS = 3_000; // a person takes more than 3 s to fill the form
const MAX_FORM_AGE_MS = 24 * 3600_000;
const HOUR = 3600_000;
const PER_IP_PER_HOUR = 3;
const SITE_WIDE_PER_HOUR = 20;
const SAME_EMAIL_WINDOW = 24 * HOUR;

const byIp = new Map<string, number[]>();
const byEmail = new Map<string, number>();
let siteWide: number[] = [];

/** Visitor IP behind the AlwaysData proxy: the last X-Forwarded-For entry, added by the proxy. */
export function clientIp(event: RequestEvent): string {
	const xff = event.request.headers.get('x-forwarded-for');
	if (xff) {
		const parts = xff.split(',').map((p) => p.trim()).filter(Boolean);
		if (parts.length) return parts[parts.length - 1];
	}
	try {
		return event.getClientAddress();
	} catch {
		return 'unknown';
	}
}

export type GuardVerdict = 'ok' | 'bot' | 'too-many';

/** Decides whether a sign-up may be sent. Records it when it is accepted. */
export function checkSignup(event: RequestEvent, form: FormData, email: string, now = Date.now()): GuardVerdict {
	if (form.get(HONEYPOT_FIELD)?.toString().trim()) return 'bot';

	const renderedAt = Number(form.get(RENDERED_AT_FIELD));
	if (!Number.isFinite(renderedAt) || now - renderedAt < MIN_FILL_MS || now - renderedAt > MAX_FORM_AGE_MS)
		return 'bot';

	const ip = clientIp(event);
	const recentIp = (byIp.get(ip) ?? []).filter((t) => now - t < HOUR);
	siteWide = siteWide.filter((t) => now - t < HOUR);
	const lastSameEmail = byEmail.get(email);

	if (lastSameEmail !== undefined && now - lastSameEmail < SAME_EMAIL_WINDOW) return 'bot';
	if (recentIp.length >= PER_IP_PER_HOUR || siteWide.length >= SITE_WIDE_PER_HOUR) return 'too-many';

	recentIp.push(now);
	byIp.set(ip, recentIp);
	siteWide.push(now);
	byEmail.set(email, now);
	// Keep the maps small
	if (byEmail.size > 5000) byEmail.clear();
	if (byIp.size > 5000) byIp.clear();
	return 'ok';
}

/** Cancels an accepted sign-up whose email could not be sent, so that the person can try again. */
export function releaseSignup(event: RequestEvent, email: string, acceptedAt: number): void {
	const ip = clientIp(event);
	byIp.set(ip, (byIp.get(ip) ?? []).filter((t) => t !== acceptedAt));
	siteWide = siteWide.filter((t) => t !== acceptedAt);
	if (byEmail.get(email) === acceptedAt) byEmail.delete(email);
}
