// RFC 9116: whom to contact about a security issue on the site. Expires a year
// after each build, so a deployed site never carries a stale file.
import { config } from '#lib/config.js';

const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString();

export function GET({ url }) {
	const body = [
		`Contact: mailto:${config.emails.webmaster}`,
		`Expires: ${expires}`,
		'Preferred-Languages: en, fr',
		`Canonical: ${url.origin}/.well-known/security.txt`,
		''
	].join('\n');
	return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
