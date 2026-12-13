// Mailing list shared by IOEA and SIOE: the Mailjet list "SIOE/IOEA".
// The same file is used by www.ioea.eu and www.sioe.org; only SITE differs.
//
// Double opt-in, done here (Mailjet only does it for its own hosted widgets):
//   1. the form sends a confirmation email with a signed link (valid 7 days, nothing stored);
//   2. the link opens a page with a "Confirm" button: mail scanners that open links on their
//      own do not press buttons, so nobody is subscribed without clicking;
//   3. the button adds the address to the Mailjet list.
//
// Environment: MAILJET_API_KEY, MAILJET_API_SECRET, MAILJET_LIST_ID (read when used).
// MAILJET_SANDBOX=1 (tests only): Mailjet checks the confirmation email but does not send it.

import { createHmac, timingSafeEqual } from 'node:crypto';

export const SITE = {
	name: 'IOEA',
	longName: 'Institutional and Organizational Economics Academy',
	url: 'https://www.ioea.eu',
	confirmPath: '/community/join/confirm',
	from: { Email: 'webmaster@ioea.eu', Name: 'IOEA' }
};

const LINK_VALIDITY_MS = 7 * 24 * 3600_000;
const API = 'https://api.mailjet.com';

function credentials() {
	const key = process.env.MAILJET_API_KEY?.trim();
	const secret = process.env.MAILJET_API_SECRET?.trim();
	const listId = process.env.MAILJET_LIST_ID?.trim();
	if (!key || !secret || !listId) throw new Error('Mailjet is not configured (MAILJET_* missing)');
	return { key, secret, listId, auth: 'Basic ' + Buffer.from(`${key}:${secret}`).toString('base64') };
}

// A connection to Mailjet is sometimes reset (seen in production: "fetch failed", ECONNRESET):
// try again twice. Only network errors are retried, not HTTP errors.
const ATTEMPTS = 3;

async function mailjet(path: string, body: unknown): Promise<void> {
	const { auth } = credentials();
	for (let attempt = 1; ; attempt++) {
		let res: Response;
		try {
			res = await fetch(API + path, {
				method: 'POST',
				headers: { Authorization: auth, 'Content-Type': 'application/json' },
				body: JSON.stringify(body),
				signal: AbortSignal.timeout(15_000)
			});
		} catch (e) {
			if (attempt >= ATTEMPTS) throw e;
			console.warn(`Mailjet ${path}: network error, attempt ${attempt} of ${ATTEMPTS}`, e);
			await new Promise((r) => setTimeout(r, 500 * attempt));
			continue;
		}
		if (!res.ok) throw new Error(`Mailjet ${path}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
		return;
	}
}

// --- Signed confirmation links ---

function signature(email: string, name: string, issuedAt: number): string {
	const { secret } = credentials();
	return createHmac('sha256', `mailing-list-confirm:${secret}`)
		.update(`${email}\n${name}\n${issuedAt}`)
		.digest('base64url');
}

export function confirmationUrl(email: string, name: string, now = Date.now()): string {
	const params = new URLSearchParams({ email, name, t: String(now), s: signature(email, name, now) });
	return `${SITE.url}${SITE.confirmPath}?${params}`;
}

export type LinkCheck =
	| { ok: true; email: string; name: string }
	| { ok: false; reason: 'invalid' | 'expired' };

export function checkConfirmation(params: URLSearchParams | FormData, now = Date.now()): LinkCheck {
	const email = params.get('email')?.toString() ?? '';
	const name = params.get('name')?.toString() ?? '';
	const issuedAt = Number(params.get('t'));
	const given = params.get('s')?.toString() ?? '';
	if (!email || !Number.isFinite(issuedAt) || !given) return { ok: false, reason: 'invalid' };
	const expected = signature(email, name, issuedAt);
	const a = Buffer.from(given);
	const b = Buffer.from(expected);
	if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, reason: 'invalid' };
	if (now - issuedAt > LINK_VALIDITY_MS || issuedAt > now + 60_000) return { ok: false, reason: 'expired' };
	return { ok: true, email, name };
}

// --- Mailjet calls ---

const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Sends the "confirm your subscription" email. Throws if Mailjet refuses it. */
export async function sendConfirmationEmail(email: string, name: string): Promise<void> {
	const url = confirmationUrl(email, name);
	if (process.env.MAILJET_SANDBOX === '1') console.log('Mailing list (sandbox): confirmation link', url);
	const greeting = name ? `Dear ${escapeHtml(name)},` : 'Hello,';
	await mailjet('/v3.1/send', {
		SandboxMode: process.env.MAILJET_SANDBOX === '1',
		Messages: [
			{
				From: SITE.from,
				To: [{ Email: email, Name: name || undefined }],
				Subject: `Please confirm your subscription to the ${SITE.name} mailing list`,
				TextPart: `${name ? `Dear ${name},` : 'Hello,'}

Someone, hopefully you, asked to subscribe this address to the mailing list shared by IOEA and SIOE (calls for applications and papers, major announcements: a few emails a year).

To confirm, open this link and press the "Confirm" button (the link is valid for 7 days):
${url}

If you did not ask for this, ignore this email: you will not be subscribed.

${SITE.longName}
${SITE.url}`,
				HTMLPart: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #222;">
<p>${greeting}</p>
<p>Someone, hopefully you, asked to subscribe this address to the mailing list shared by IOEA and SIOE: calls for applications and papers, and major announcements, a few emails a year.</p>
<p style="margin: 28px 0;"><a href="${escapeHtml(url)}" style="background: #5d4a78; color: #fff; padding: 12px 22px; border-radius: 6px; text-decoration: none; font-weight: bold;">Confirm my subscription</a></p>
<p style="font-size: 14px; color: #555;">The link is valid for 7 days. If you did not ask for this, ignore this email: you will not be subscribed.</p>
<hr style="border: none; border-top: 1px solid #ddd; margin-top: 28px;">
<p style="font-size: 12px; color: #777;">${SITE.longName}<br><a href="${SITE.url}">${SITE.url}</a></p>
</div>`,
				CustomCampaign: 'mailing-list-confirmation',
				TrackClicks: 'disabled',
				TrackOpens: 'disabled'
			}
		]
	});
}

/** Adds a confirmed address to the shared list (subscribes it again if it had left). */
export async function subscribe(email: string, name = ''): Promise<void> {
	const { listId } = credentials();
	await mailjet(`/v3/REST/contactslist/${encodeURIComponent(listId)}/managecontact`, {
		Email: email,
		Name: name,
		Action: 'addforce'
	});
}
