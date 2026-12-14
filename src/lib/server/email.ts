import { config, getConfig, staticConfig } from "#lib/config.js";
import { wrapEmailLayout, htmlToText, escapeHtml as escapeEmailHtml, EMAIL_COLORS, SITE_URL } from "#lib/server/emailLayout.js";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  /** Plain-text part; generated from the HTML when absent (spam filters expect one) */
  text?: string;
  from?: string;
  cc?: string | string[];
  /** Replies go to the coordination by default, not to the sending mailbox */
  replyTo?: string;
}

// Helper function to get ordinal suffix
function getOrdinal(num: number): string {
  const lastDigit = num % 10;
  const lastTwoDigits = num % 100;

  // Handle special cases: 11th, 12th, 13th (not 11st, 12nd, 13rd)
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
    return "th";
  }

  // Handle regular cases
  if (lastDigit === 1) return "st";
  if (lastDigit === 2) return "nd";
  if (lastDigit === 3) return "rd";
  return "th";
}

// Simple email sending utility
// Uses nodemailer with SMTP configuration from environment variables
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  // Get from address and name from environment or config
  const fromEmail = process.env.SMTP_FROM_EMAIL || config.emails.general;
  const fromName = process.env.SMTP_FROM_NAME || "IOEA Team";
  const fromAddress = fromName ? `${fromName} <${fromEmail}>` : fromEmail;

  const { to, subject, html, from = fromAddress, cc, replyTo = config.emails.coordination } = options;
  const text = options.text ?? htmlToText(html);

  // For development, just log the email
  if (process.env.NODE_ENV === "development" || !process.env.SMTP_HOST) {
    console.log("=== Email ===");
    console.log("From:", from);
    console.log("To:", to);
    if (cc) console.log("CC:", cc);
    console.log("Reply-To:", replyTo);
    console.log("Subject:", subject);
    console.log("Text:", text);
    console.log("=============");
    return true;
  }

  // Production: send actual email using nodemailer
  try {
    const nodemailer = await import("nodemailer");

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure:
        process.env.SMTP_SECURE === "true" || process.env.SMTP_PORT === "465", // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
      // Allow self-signed certificates if needed
      tls: {
        rejectUnauthorized: process.env.SMTP_REJECT_UNAUTHORIZED !== "false",
      },
    });

    await transporter.sendMail({
      from: from,
      to: to,
      cc: cc,
      replyTo: replyTo,
      subject: subject,
      text: text,
      html: html,
    });

    console.log(`Email sent successfully to ${to}`);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    // Don't fail the application submission if email fails
    // Log the error but return true so the application is still saved
    return true;
  }
}

// Application receipt, sent to the applicant (CC webmaster)
export async function applicationReceiptEmail(applicant: {
  firstName: string;
  lastName: string;
  email: string;
}): Promise<EmailOptions> {
  const fullConfig = getConfig();
  const year = fullConfig.session.year;
  const session = `${fullConfig.sessionNumber}${getOrdinal(fullConfig.sessionNumber)} session`;
  const dates = fullConfig.session.fullDateRange.replace("-", "–");
  const venue = `${fullConfig.venue.name}, ${fullConfig.venue.country}`;
  const notification = fullConfig.deadlines.notification?.trim();
  const decision = notification ? `on ${notification}` : "after the application deadline";
  const contact = fullConfig.emails.coordination;
  const editionUrl = `${SITE_URL}/${year}`;
  const firstName = applicant.firstName.trim();
  const fullName = `${firstName} ${applicant.lastName.trim()}`.trim();

  const subject = `IOEA ${year}: application received – ${fullName}`;
  const preheader = `Receipt for your application to the IOEA ${year} summer school. Decisions ${decision}.`;

  const text = `Dear ${firstName},

Thank you for applying to IOEA ${year}. This email is your receipt: we have received your application, your CV and your paper.

Applicant: ${fullName}
Session: ${session} of the Institutional and Organizational Economics Academy
Dates: ${dates}
Venue: ${venue}
Decisions: ${notification || "after the deadline"}

The selection committee will review all applications after the deadline. You will be notified by email ${decision}. There is nothing else to do in the meantime.

Programme and practical information: ${editionUrl}

For any question, reply to this email or write to ${contact}.

Best regards,

The IOEA organizing team
Institutional and Organizational Economics Academy
${SITE_URL}
`;

  const c = EMAIL_COLORS;
  const P = "margin:0 0 16px;";
  const LABEL = `padding:6px 16px 6px 0; vertical-align:top; white-space:nowrap; font-size:12px; letter-spacing:0.05em; text-transform:uppercase; color:${c.muted};`;
  const VALUE = `padding:6px 0; vertical-align:top; font-size:15px; line-height:1.5; color:${c.text};`;
  const row = (label: string, value: string) =>
    `<tr><td style="${LABEL}">${label}</td><td style="${VALUE}">${value}</td></tr>`;
  const e = escapeEmailHtml;

  const body = `<p style="${P}">Dear ${e(firstName)},</p>

<p style="${P}">Thank you for applying to IOEA ${year}. This email is your receipt: we have received your application, your CV and your paper.</p>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:8px 0 24px; background:${c.panel}; border-left:3px solid ${c.primary};">
<tr><td style="padding:14px 20px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
${row("Applicant", `<strong>${e(fullName)}</strong>`)}
${row("Session", `${e(session)}<br />${e(dates)}`)}
${row("Venue", e(venue))}
${row("Decisions", e(notification || "after the deadline"))}
</table>
</td></tr>
</table>

<p style="${P}">The selection committee will review all applications after the deadline. You will be notified by email ${e(decision)}. There is nothing else to do in the meantime.</p>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px auto 28px;">
<tr><td style="background:${c.primary}; border-radius:6px;">
<a href="${editionUrl}" style="display:inline-block; padding:12px 28px; color:#ffffff; text-decoration:none; font-weight:bold; font-family:Helvetica,Arial,sans-serif;">IOEA ${year} programme</a>
</td></tr>
</table>

<p style="${P}">For any question, simply reply to this email or write to <a href="mailto:${e(contact)}" style="color:${c.primary};">${e(contact)}</a>.</p>

<p style="margin:24px 0 0;">Best regards,</p>
<p style="margin:4px 0 0;"><strong>The IOEA organizing team</strong></p>`;

  return {
    to: applicant.email,
    cc: fullConfig.emails.webmaster,
    replyTo: contact,
    subject,
    text,
    html: wrapEmailLayout(body, preheader),
  };
}

// Welcome email with temporary credentials
export function welcomeUserEmail({
  name,
  email,
  temporaryPassword,
  loginUrl,
}: {
  name: string;
  email: string;
  temporaryPassword: string;
  loginUrl: string;
}): EmailOptions {
  return {
    to: email,
    subject: "Your IOEA Account Has Been Created",
    html: `
			<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
				<h2 style="color: #1a365d;">Welcome to IOEA</h2>

				<p>Dear ${name},</p>

				<p>An account has been created for you on the IOEA platform.</p>

				<p>Here are your login credentials:</p>
				<div style="background: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem; margin: 1rem 0;">
					<p style="margin: 0.25rem 0;"><strong>Email:</strong> ${email}</p>
					<p style="margin: 0.25rem 0;"><strong>Temporary Password:</strong> ${temporaryPassword}</p>
				</div>

				<p>You will be asked to change your password on first login.</p>

				<p>
					<a href="${loginUrl}" style="display: inline-block; background: #4c1d95; color: white; padding: 0.75rem 1.5rem; border-radius: 6px; text-decoration: none; font-weight: bold;">Login Now</a>
				</p>

				<p style="font-size: 0.9rem; color: #718096;">If you did not expect this email, please ignore it.</p>

				<hr style="margin-top: 30px; border: none; border-top: 1px solid #e2e8f0;">
				<p style="font-size: 12px; color: #718096;">
					Institutional and Organizational Economics Academy<br>
					<a href="https://www.ioea.eu">https://www.ioea.eu</a>
				</p>
			</div>
		`,
  };
}

// Password reset email
export function passwordResetEmail({
  name,
  email,
  resetUrl,
}: {
  name: string;
  email: string;
  resetUrl: string;
}): EmailOptions {
  return {
    to: email,
    subject: "IOEA - Password Reset Request",
    html: `
			<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
				<h2 style="color: #1a365d;">Password Reset</h2>

				<p>Dear ${name},</p>

				<p>We received a request to reset your password for your IOEA account.</p>

				<p>Click the button below to reset your password. This link will expire in 1 hour.</p>

				<p>
					<a href="${resetUrl}" style="display: inline-block; background: #4c1d95; color: white; padding: 0.75rem 1.5rem; border-radius: 6px; text-decoration: none; font-weight: bold;">Reset Password</a>
				</p>

				<p style="font-size: 0.9rem; color: #718096;">If you didn't request this, you can safely ignore this email. Your password will not be changed.</p>

				<hr style="margin-top: 30px; border: none; border-top: 1px solid #e2e8f0;">
				<p style="font-size: 12px; color: #718096;">
					Institutional and Organizational Economics Academy<br>
					<a href="https://www.ioea.eu">https://www.ioea.eu</a>
				</p>
			</div>
		`,
  };
}

// Email change verification
export function emailChangeVerificationEmail({
  name,
  newEmail,
  verifyUrl,
}: {
  name: string;
  newEmail: string;
  verifyUrl: string;
}): EmailOptions {
  return {
    to: newEmail,
    subject: "IOEA - Verify Your New Email Address",
    html: `
			<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
				<h2 style="color: #1a365d;">Verify Your New Email</h2>

				<p>Dear ${name},</p>

				<p>You requested to change your IOEA account email to this address.</p>

				<p>Click the button below to confirm this change. This link will expire in 1 hour.</p>

				<p>
					<a href="${verifyUrl}" style="display: inline-block; background: #4c1d95; color: white; padding: 0.75rem 1.5rem; border-radius: 6px; text-decoration: none; font-weight: bold;">Verify Email</a>
				</p>

				<p style="font-size: 0.9rem; color: #718096;">If you didn't request this change, you can safely ignore this email.</p>

				<hr style="margin-top: 30px; border: none; border-top: 1px solid #e2e8f0;">
				<p style="font-size: 12px; color: #718096;">
					Institutional and Organizational Economics Academy<br>
					<a href="https://www.ioea.eu">https://www.ioea.eu</a>
				</p>
			</div>
		`,
  };
}

// Newsletter subscription confirmation
export function newsletterConfirmationEmail(email: string): EmailOptions {
  return {
    to: email,
    subject: "Welcome to the IOEA Community",
    html: `
			<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
				<h2 style="color: #1a365d;">Welcome to the IOEA Community!</h2>

				<p>Thank you for joining the Institutional and Organizational Economics Academy mailing list.</p>

				<p>You will now receive updates about:</p>
				<ul>
					<li>Upcoming IOEA sessions</li>
					<li>Call for applications</li>
					<li>News and events from the community</li>
				</ul>

				<p>Visit our website to learn more about our program: <a href="https://www.ioea.eu">https://www.ioea.eu</a></p>

				<p>Best regards,<br>
				The IOEA Team</p>
			</div>
		`,
  };
}
