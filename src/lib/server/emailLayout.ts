/**
 * Email layout shell: wraps a body in the IOEA chrome (centered card, logo header, footer).
 * Same structure as the SIOE extranet emails, with the IOEA palette:
 *   #5d4a78  purple (primary accent)
 *   #5a9fa2  teal (secondary accent)
 *   #2d2838  body text
 *   #f7f6f9  page background
 *
 * Deliverability: table layout and inline styles only (many clients ignore <style>),
 * one image hosted on the sender's own domain, a hidden preheader, no tracking.
 */

export const SITE_URL = 'https://www.ioea.eu';
const LOGO_URL = `${SITE_URL}/site-logo.png`;

export const EMAIL_COLORS = {
	primary: '#5d4a78',
	accent: '#5a9fa2',
	text: '#2d2838',
	muted: '#857f90',
	panel: '#f7f6f9'
};

const FONT = "Helvetica,Arial,sans-serif";

export const escapeHtml = (value: string): string =>
	value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

export function wrapEmailLayout(bodyHtml: string, preheader?: string): string {
	const c = EMAIL_COLORS;
	const preheaderHtml = preheader
		? `<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; color:transparent;">${escapeHtml(preheader)}</div>`
		: '';

	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>IOEA</title>
</head>
<body style="margin:0; padding:0; background:${c.panel}; font-family:${FONT}; color:${c.text};">
${preheaderHtml}
<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${c.panel};">
<tr><td align="center" style="padding:40px 16px;">

<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" width="640" style="max-width:640px; width:100%; background:#ffffff; border-top:4px solid ${c.primary};">

<tr><td align="center" style="padding:40px 40px 28px;">
<a href="${SITE_URL}" style="text-decoration:none; border:0; outline:none;">
<img src="${LOGO_URL}" alt="IOEA – Institutional and Organizational Economics Academy" width="180" height="70" style="display:block; border:0; outline:none; width:180px; max-width:180px; height:auto;" />
</a>
</td></tr>

<tr><td style="padding:0 48px 8px;">
<div style="border-top:1px solid #e8e4ee;"></div>
</td></tr>

<tr><td style="padding:24px 48px 44px; font-size:16px; line-height:1.65; color:${c.text}; font-family:${FONT};">
${bodyHtml}
</td></tr>

</table>

<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" width="640" style="max-width:640px; width:100%;">
<tr><td align="center" style="padding:20px 16px 8px; font-size:12px; line-height:1.6; color:${c.muted}; font-family:${FONT};">
Institutional and Organizational Economics Academy<br />
<a href="${SITE_URL}" style="color:${c.muted}; text-decoration:underline;">www.ioea.eu</a>
</td></tr>
</table>

</td></tr>
</table>
</body>
</html>`;
}

/** Plain-text version of an HTML email, for messages that do not provide one. */
export function htmlToText(html: string): string {
	return html
		.replace(/<(style|title|head)[\s\S]*?<\/\1>/gi, '')
		.replace(/<div style="display:none[\s\S]*?<\/div>/i, '')
		.replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, label: string) => {
			const text = label.replace(/<[^>]+>/g, '').trim();
			const url = href.replace(/^mailto:/, '');
			return text && text !== url ? `${text} (${url})` : url;
		})
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<\/(p|div|h[1-6]|tr|li)>/gi, '\n\n')
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/[ \t]+\n/g, '\n')
		.replace(/\n[ \t]+/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}
