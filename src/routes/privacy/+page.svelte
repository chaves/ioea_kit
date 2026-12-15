<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { config } from '#lib/config.js';

	// Update when the practices described below change
	const lastUpdated = 'December 2026';
	const contact = config.emails.coordination;
</script>

<SEO
	title="Privacy policy"
	description="How the Institutional and Organizational Economics Academy (IOEA) collects, uses and protects personal data."
/>

<PageHeader title="Privacy policy" showSubscribe={false} />

<section class="section-space">
	<div class="container">
		<article class="privacy max-w-3xl">
			<p class="lead">
				This page explains what personal data the Institutional and Organizational Economics
				Academy (IOEA) collects through www.ioea.eu, why, how long it is kept, who can see it,
				and how you can exercise your rights under the European General Data Protection
				Regulation (GDPR).
			</p>
			<p class="updated">Last updated: {lastUpdated}</p>

			<h2>Who is responsible</h2>
			<!-- TODO: controller set to Université Paris Dauphine – PSL pending confirmation by its
			     Data Protection Officer (DPO); once confirmed, add the DPO's contact address here. -->
			<p>
				The data controller is Université Paris Dauphine – PSL, Place du Maréchal de Lattre de
				Tassigny, 75775 Paris Cedex 16, France. The IOEA is directed by Professor Eric Brousseau.
				For any question about your data, or to exercise your rights, write to
				<a href="mailto:{contact}">{contact}</a>.
			</p>

			<h2>What we collect, why, and for how long</h2>

			<h3>Applications to the academy</h3>
			<p>
				When you apply through the <a href="/call">application form</a>, we collect your name,
				email address, nationality, gender, year of birth (stored as your age in the year of the
				session), current status, research domain, highest diploma, institution, department and
				country, the title and summary of your project, and, for PhD students, the name and email
				address of your supervisor and your expected year of completion. You also upload a CV and a
				paper or a presentation of your research project.
			</p>
			<ul>
				<li>
					<strong>Purpose:</strong> to assess your application and select the participants. Gender,
					nationality and age are also used, in aggregate, to monitor the diversity of the
					applicants and participants.
				</li>
				<li>
					<strong>Legal basis:</strong> steps taken at your request before taking part in the
					academy, and your consent, given when you submit the form.
				</li>
				<li>
					<strong>Who sees it:</strong> the IOEA organizers and the members of the selection
					committee. Your CV is only available to them, after logging in.
				</li>
				<li>
					<strong>How long:</strong> if you are not selected, your application, CV and paper are
					deleted one year after the session you applied to. If you are selected, see below.
				</li>
			</ul>

			<h3>Participants</h3>
			<p>
				Selected applicants receive an account on the participants' area. There they can complete
				their profile (name, institution, photo), upload their paper and give their travel details
				(arrival and departure dates, means of transport, flight numbers) so that we can organize
				transfers to the venue.
			</p>
			<ul>
				<li>
					<strong>Published on the website:</strong> the page of each edition lists the participants
					with their name, institution, photo, and the title, summary and file of their paper. This
					is the public record of the academy. You can ask us at any time to remove your photo or
					your paper, or to have your name removed.
				</li>
				<li>
					<strong>Travel details</strong> are only used to organize your arrival and departure, and
					are deleted one year after the session.
				</li>
				<li>
					<strong>Legal basis:</strong> the organization of your participation, and, for the public
					pages, the legitimate interest of the IOEA in keeping a record of its editions.
				</li>
			</ul>

			<h3>Mailing list</h3>
			<p>
				If you <a href="/community/join">join our mailing list</a>, your name and email address are
				added to the mailing list that IOEA shares with the Society for Institutional &amp;
				Organizational Economics (SIOE), after you confirm your subscription from the email we send
				you. The list is used only for calls for applications and papers and major announcements, a
				few emails a year, based on your consent, until you unsubscribe. Every email has an
				unsubscribe link; you can also write to <a href="mailto:{contact}">{contact}</a>.
			</p>

			<h3>Accounts of organizers, reviewers and participants</h3>
			<p>
				For people who log in, we store their name, email address, role and a password that is
				never stored in clear text (only a one-way hash). Accounts are deleted when they are no
				longer needed.
			</p>

			<h3>Emails you send us</h3>
			<p>
				When you write to us, we keep your message for as long as needed to answer it and to
				follow up on your participation.
			</p>

			<h2>Cookies</h2>
			<p>
				The website uses <strong>one cookie</strong>, <code>ioea_session</code>, and only when you
				log in. It keeps you logged in for at most 24 hours and is strictly necessary for the
				participants' and organizers' areas, so it needs no consent. We use no audience
				measurement, no advertising and no tracking cookies.
			</p>

			<h2>Third-party services</h2>
			<ul>
				<li>
					<strong>Hosting and email:</strong> the website, its database, the uploaded files and the
					emails it sends are hosted by alwaysdata (Paris, France).
				</li>
				<li>
					<strong>Mailing list:</strong> the list and its emails are managed with Mailjet (Sinch
					Mailjet, France), which stores the subscribers' names and email addresses in the European
					Union.
				</li>
				<li>
					<strong>Coordination mailbox:</strong> the address {contact} is a Gmail account (Google).
					Emails sent to it are therefore stored by Google, which
					may process data outside the European Union under the safeguards of the EU–US Data
					Privacy Framework.
				</li>
				<li>
					<strong>Videos:</strong> the video thumbnails are loaded from YouTube (Google). A video
					itself is only loaded when you click on it, from youtube-nocookie.com, the privacy-enhanced
					mode of YouTube.
				</li>
				<li>
					<strong>Photo cropping:</strong> on the participants' profile page, the tool used to crop
					the photo is loaded from cdnjs (Cloudflare).
				</li>
			</ul>
			<p>Fonts are served by www.ioea.eu itself. We never sell or rent your data.</p>

			<h2>Security</h2>
			<p>
				The website is only served over HTTPS. Passwords are hashed, CVs and travel details are
				restricted to the people who need them, and applications are reviewed in a password-protected
				area.
			</p>

			<h2>Your rights</h2>
			<p>
				You can ask to access your data, correct it, delete it, receive a copy of it, restrict or
				object to its processing, and withdraw your consent at any time (this does not affect what
				was done before). Write to <a href="mailto:{contact}">{contact}</a>; we answer within one
				month. If you think your rights are not respected, you can lodge a complaint with the French
				data protection authority, the
				<a href="https://www.cnil.fr/en" target="_blank" rel="noopener">CNIL</a>, or with the
				authority of your country.
			</p>

			<h2>Changes</h2>
			<p>
				We update this page when our practices change. The date at the top shows the last
				update.
			</p>
		</article>
	</div>
</section>

<style>
	.privacy h2 {
		color: var(--color-primary, #5d4a78);
		font-size: 1.5rem;
		margin: 2.5rem 0 1rem;
		padding-bottom: 0.5rem;
		border-bottom: 2px solid var(--color-secondary, #5a9fa2);
	}
	.privacy h3 {
		font-size: 1.2rem;
		margin: 1.75rem 0 0.75rem;
	}
	.privacy p,
	.privacy li {
		line-height: 1.7;
	}
	.privacy p {
		margin: 0 0 1rem;
	}
	.privacy ul {
		margin: 0 0 1rem;
		padding-left: 1.25rem;
		list-style: disc;
	}
	.privacy li {
		margin-bottom: 0.5rem;
	}
	.privacy .lead {
		font-size: 1.1rem;
	}
	.privacy .updated {
		font-size: 0.9rem;
		opacity: 0.75;
	}
</style>
