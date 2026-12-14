// Mailing list shared by IOEA and SIOE: the Mailjet list "SIOE/IOEA".
// The same file is used by www.ioea.eu and www.sioe.org; only SITE differs.
//
// Double opt-in, done here (Mailjet only does it for its own hosted widgets):
//   1. the form sends a confirmation email with a signed link (valid 7 days, nothing stored);
//   2. the link opens a page with a "Confirm" button: mail scanners that open links on their
//      own do not press buttons, so nobody is subscribed without clicking;
//   3. the button adds the address to the Mailjet list.
//
// Environment: MAILJET_API_KEY, MAILJET_API_SECRET, MAILJET_LIST_ID (read when used);
// MAILING_QUEUE_FILE (optional): where jobs wait when Mailjet cannot be reached;
// MAILING_SIGNUPS_FILE (optional): log of every confirmed sign-up.
// MAILJET_SANDBOX=1 (tests only): Mailjet checks the confirmation email but does not send it.

import { createHmac, timingSafeEqual } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { request as httpsRequest } from 'node:https';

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

// --- Talking to Mailjet ---
//
// From the site's server (AlwaysData http12), HTTPS connections to api.mailjet.com are reset
// (ECONNRESET) while the same request gets through from other machines. Suspect: Node 26 opens
// TLS with a post-quantum key share (X25519MLKEM768), whose larger first message some firewalls
// drop. So when fetch fails on the network, the request goes again over node:https with classic
// key exchange only, and the log says which way worked. If both fail, the caller queues the job
// (see "Queue" below) instead of showing an error.

/**
 * Worth trying again later: a network failure, or an answer that says nothing about the address
 * (account or key refused, rate limit, Mailjet down).
 */
export class MailjetNetworkError extends Error {
	constructor(path: string, cause: unknown) {
		super(`Mailjet ${path}: ${cause instanceof Error ? cause.message : 'network error'}`, { cause });
		this.name = 'MailjetNetworkError';
	}
}

type Answer = { status: number; text: string };

function postWithFetch(url: string, headers: Record<string, string>, body: string): Promise<Answer> {
	return fetch(url, { method: 'POST', headers, body, signal: AbortSignal.timeout(15_000) }).then(
		async (res) => ({ status: res.status, text: await res.text() })
	);
}

function postWithClassicTls(url: string, headers: Record<string, string>, body: string): Promise<Answer> {
	return new Promise((resolve, reject) => {
		const req = httpsRequest(
			url,
			{
				method: 'POST',
				headers: { ...headers, 'Content-Length': String(Buffer.byteLength(body)) },
				ecdhCurve: 'X25519:prime256v1:secp384r1',
				agent: false,
				timeout: 15_000
			},
			(res) => {
				let text = '';
				res.setEncoding('utf8');
				res.on('data', (chunk: string) => (text += chunk));
				res.on('end', () => resolve({ status: res.statusCode ?? 0, text }));
				res.on('error', reject);
			}
		);
		req.on('timeout', () => req.destroy(new Error('timeout')));
		req.on('error', reject);
		req.end(body);
	});
}

/** Tests replace the two ways of sending. */
export const transport = { fetch: postWithFetch, classicTls: postWithClassicTls };

async function mailjet(path: string, payload: unknown): Promise<void> {
	const { auth } = credentials();
	const headers = { Authorization: auth, 'Content-Type': 'application/json' };
	const body = JSON.stringify(payload);
	let answer: Answer | undefined;
	try {
		answer = await transport.fetch(API + path, headers, body);
	} catch (fetchError) {
		console.warn(`Mailjet ${path}: fetch failed, trying classic TLS`, fetchError);
		for (let attempt = 1; attempt <= 2 && !answer; attempt++) {
			try {
				answer = await transport.classicTls(API + path, headers, body);
				console.warn(`Mailjet ${path}: classic TLS worked (attempt ${attempt}) where fetch failed`);
			} catch (tlsError) {
				if (attempt === 2) throw new MailjetNetworkError(path, tlsError);
				await new Promise((r) => setTimeout(r, 1000));
			}
		}
	}
	if (!answer || answer.status < 200 || answer.status >= 300) {
		const error = new Error(`Mailjet ${path}: HTTP ${answer?.status} ${answer?.text.slice(0, 300)}`);
		// 400: Mailjet refuses this address or message. Anything else is about Mailjet, not the address
		if (answer?.status === 400) throw error;
		throw new MailjetNetworkError(path, error);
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

// --- Queue ---
//
// When Mailjet cannot be reached, the visitor is not told to come back later: the job (send the
// confirmation email, or add the confirmed address to the list) is written to a file and tried
// again every 10 minutes until it goes through: a sign-up is never dropped for a network problem
// (only when Mailjet answers and refuses it). The file sits next to the site (gitignored), so it
// survives restarts and deploys; it only holds addresses waiting for Mailjet.

type Job = { kind: 'confirm' | 'subscribe'; email: string; name: string; queuedAt: number; tries: number };

const QUEUE_FILE = process.env.MAILING_QUEUE_FILE ?? '.mailing-queue.json';
const RETRY_EVERY_MS = 10 * 60_000;

function readQueue(): Job[] {
	try {
		return existsSync(QUEUE_FILE) ? (JSON.parse(readFileSync(QUEUE_FILE, 'utf8')) as Job[]) : [];
	} catch (e) {
		console.error('Mailing list: queue file unreadable, starting a new one', e);
		return [];
	}
}

function writeQueue(jobs: Job[]): void {
	const tmp = `${QUEUE_FILE}.${process.pid}.tmp`;
	writeFileSync(tmp, JSON.stringify(jobs, null, 1), { mode: 0o600 });
	renameSync(tmp, QUEUE_FILE);
}

function enqueue(kind: Job['kind'], email: string, name: string): void {
	const jobs = readQueue().filter((j) => !(j.kind === kind && j.email === email));
	jobs.push({ kind, email, name, queuedAt: Date.now(), tries: 0 });
	writeQueue(jobs);
	console.warn(`Mailing list: Mailjet unreachable, "${kind}" queued (${jobs.length} waiting)`);
	startQueue(false);
}

const run = (job: Pick<Job, 'kind' | 'email' | 'name'>) =>
	job.kind === 'confirm' ? sendConfirmationEmail(job.email, job.name) : subscribe(job.email, job.name);

let processing = false;

/** Tries every queued job once. Returns how many are still waiting. */
export async function processQueue(): Promise<number> {
	if (processing) return readQueue().length;
	processing = true;
	try {
		const jobs = readQueue();
		if (!jobs.length) return 0;
		const done = new Set<Job>();
		for (const job of jobs) {
			try {
				await run(job);
				done.add(job);
				console.log(`Mailing list: queued "${job.kind}" done after ${job.tries + 1} tries`);
			} catch (e) {
				job.tries++;
				if (!(e instanceof MailjetNetworkError)) {
					done.add(job); // Mailjet answered and refused: trying again will not help
					console.error(`Mailing list: queued "${job.kind}" for ${job.email} refused by Mailjet, dropped`, e);
				}
			}
		}
		// Jobs queued while this ran are kept: re-read before writing
		const left = readQueue()
			.filter((j) => ![...done].some((d) => d.kind === j.kind && d.email === j.email && d.queuedAt === j.queuedAt))
			.map((j) => jobs.find((k) => k.kind === j.kind && k.email === j.email && k.queuedAt === j.queuedAt) ?? j);
		writeQueue(left);
		return left.length;
	} finally {
		processing = false;
	}
}

let timer: ReturnType<typeof setInterval> | undefined;

/**
 * Retries queued jobs every 10 minutes. At start-up (`now`), jobs left by the previous run are
 * tried at once; a job just queued waits for the next round.
 */
export function startQueue(now = true): void {
	if (now && readQueue().length) processQueue().catch((e) => console.error('Mailing list: queue run failed', e));
	if (timer) return;
	timer = setInterval(() => {
		processQueue().catch((e) => console.error('Mailing list: queue run failed', e));
	}, RETRY_EVERY_MS);
	timer.unref();
}

/** Sends the confirmation email now, or queues it if Mailjet cannot be reached. */
export async function requestSubscription(email: string, name: string): Promise<'sent' | 'queued'> {
	try {
		await sendConfirmationEmail(email, name);
		return 'sent';
	} catch (e) {
		if (!(e instanceof MailjetNetworkError)) throw e;
		enqueue('confirm', email, name);
		return 'queued';
	}
}

// Every confirmed sign-up, one JSON line each: the list can be rebuilt from it whatever happens to
// Mailjet (and imported into another provider). Server only, gitignored.
const SIGNUPS_FILE = process.env.MAILING_SIGNUPS_FILE ?? '.mailing-signups.jsonl';

/** Adds the confirmed address to the list now, or queues it if Mailjet cannot be reached. */
export async function confirmSubscription(email: string, name: string): Promise<'done' | 'queued'> {
	try {
		appendFileSync(SIGNUPS_FILE, JSON.stringify({ email, name, site: SITE.name, at: new Date().toISOString() }) + '\n', {
			mode: 0o600
		});
	} catch (e) {
		console.error('Mailing list: could not record the sign-up in', SIGNUPS_FILE, e);
	}
	try {
		await subscribe(email, name);
		return 'done';
	} catch (e) {
		if (!(e instanceof MailjetNetworkError)) throw e;
		enqueue('subscribe', email, name);
		return 'queued';
	}
}
