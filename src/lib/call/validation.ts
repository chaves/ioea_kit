// Rules of the call application form (/call), shared by the browser and the server:
// the browser checks everything before sending, the server checks again.
import { config, phdCompletionYears } from '#lib/config.js';

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const TEXT_MAX = 255; // VARCHAR(255) columns of call_submissions
export const SUMMARY_MIN = 50;
export const SUMMARY_MAX = 2000;

// Form fields, in the order they appear on the page
export const CALL_FIELDS = [
	'first_name',
	'last_name',
	'email',
	'nationality',
	'gender',
	'birth_year',
	'status',
	'domain',
	'diploma',
	'university',
	'department',
	'country',
	'phd_title',
	'phd_ad_name',
	'phd_ad_mail',
	'phd_year',
	'phd_summary',
	'cv',
	'paper',
	'consent'
] as const;

export type CallField = (typeof CALL_FIELDS)[number];

// Gender answers; the code is what call_submissions.gender stores
export const GENDER_OPTIONS: Record<string, string> = {
	F: 'Female',
	M: 'Male',
	O: 'Non-binary / other',
	N: 'Prefer not to say'
};
// Labels used in the admin export
export const GENDER_EXPORT_LABELS: Record<string, string> = {
	F: 'Female',
	M: 'Male',
	O: 'Non-binary / other',
	N: 'Not stated'
};

// Applicants give their year of birth; the age stored is the age in the session's year
export const birthYears = { min: config.currentYear - 100, max: config.currentYear - 18 };
export const ageAtSession = (birthYear: number) => config.currentYear - birthYear;
export type CallErrors = Partial<Record<CallField, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INT_RE = /^\d+$/;

export const isPhdStatus = (status: string) => status === '1';

/** Text fields, as trimmed strings. Returns one message per invalid field. */
export function validateCallFields(v: Record<string, string>, consent: boolean): CallErrors {
	const e: CallErrors = {};
	const text = (field: CallField, min: number, label: string) => {
		const s = v[field] ?? '';
		if (s.length < min) e[field] = `${label} is required (at least ${min} characters).`;
		else if (s.length > TEXT_MAX) e[field] = `${label} must not exceed ${TEXT_MAX} characters.`;
	};
	const choice = (field: CallField, message: string) => {
		if (!INT_RE.test(v[field] ?? '') || Number(v[field]) <= 0) e[field] = message;
	};

	text('first_name', 2, 'First name');
	text('last_name', 2, 'Last name');

	if (!v.email) e.email = 'Email address is required.';
	else if (!EMAIL_RE.test(v.email) || v.email.length > TEXT_MAX)
		e.email = 'Please enter a valid email address (e.g. name@example.com).';

	choice('nationality', 'Please select your nationality.');
	if (!(v.gender in GENDER_OPTIONS)) e.gender = 'Please select an answer (you may prefer not to say).';

	if (!v.birth_year) e.birth_year = 'Year of birth is required.';
	else if (
		!INT_RE.test(v.birth_year) ||
		Number(v.birth_year) < birthYears.min ||
		Number(v.birth_year) > birthYears.max
	)
		e.birth_year = `Please enter a year of birth between ${birthYears.min} and ${birthYears.max}.`;

	if (!['1', '2', '3', '4'].includes(v.status ?? '')) e.status = 'Please select your current status.';

	text('domain', 3, 'Research domain');
	text('diploma', 3, 'Highest diploma');
	text('university', 2, 'University / Institution');
	text('department', 2, 'Department');
	choice('country', 'Please select the country of your institution.');
	text('phd_title', 3, 'Title');

	if (isPhdStatus(v.status ?? '')) {
		text('phd_ad_name', 2, 'Supervisor name');
		if (!v.phd_ad_mail || !EMAIL_RE.test(v.phd_ad_mail) || v.phd_ad_mail.length > TEXT_MAX)
			e.phd_ad_mail = 'Please enter a valid supervisor email.';
		const { min, max } = phdCompletionYears;
		if (!INT_RE.test(v.phd_year ?? '') || Number(v.phd_year) < min || Number(v.phd_year) > max)
			e.phd_year = `Please enter a year between ${min} and ${max}.`;
	}

	const summary = v.phd_summary ?? '';
	if (summary.length < SUMMARY_MIN)
		e.phd_summary = `The summary must be at least ${SUMMARY_MIN} characters (currently ${summary.length}).`;
	else if (summary.length > SUMMARY_MAX)
		e.phd_summary = `The summary must not exceed ${SUMMARY_MAX} characters (currently ${summary.length}).`;

	if (!consent) e.consent = 'Please confirm the information and agree to the processing of your data.';
	return e;
}

/** Name, size and type of a chosen file; the PDF signature is checked separately. */
export function validateCallFile(file: { name: string; size: number } | null | undefined, label: string): string | null {
	if (!file || file.size === 0) return `Please upload your ${label}.`;
	if (!file.name.toLowerCase().endsWith('.pdf')) return `Your ${label} must be a PDF file.`;
	if (file.size > MAX_FILE_SIZE)
		return `Your ${label} is ${formatSize(file.size)}: the maximum is 5 MB. Please compress it.`;
	return null;
}

/** True if the first bytes are the PDF signature "%PDF-". */
export function hasPdfSignature(bytes: Uint8Array): boolean {
	const sig = [0x25, 0x50, 0x44, 0x46, 0x2d];
	return sig.every((b, i) => bytes[i] === b);
}

export function formatSize(bytes: number): string {
	if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
