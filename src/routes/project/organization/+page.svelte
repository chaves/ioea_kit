<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
</script>

<SEO
	title="Organization"
	description="Learn about how the IOEA is organized: lectures, workshops, seminars, and networking opportunities."
/>

<PageHeader title="Organization" />

<section class="section-space">
	<div class="container">
		<div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
			<div class="main-content">
				<article>
					<div class="mt-0 pt-0 border-t-0">
						<h2 class="text-primary mb-6 pb-2 border-b border-border text-2xl">Lectures</h2>
						<p class="text-base sm:text-[1.05rem] leading-relaxed mb-4 text-text">
							Each morning features two lectures by internationally renowned researchers,
							covering broad subjects within IOE. Lecturers provide summaries of existing
							literature, discuss main research questions, and explore implications for
							public policies.
						</p>
						<p class="text-base sm:text-[1.05rem] leading-relaxed mb-0 text-text">
							Topics include institutions and economic growth, economics of formal and
							informal contracts, economics of organizations, and theories of institutional changes.
						</p>
					</div>

					<div class="mt-12 pt-10 border-t border-border">
						<h2 class="text-primary mb-6 pb-2 border-b border-border text-2xl">Workshops</h2>
						<p class="text-base sm:text-[1.05rem] leading-relaxed mb-6 text-text">
							Afternoon workshops are led by invited scholars, often two in parallel so that
							participants can choose based on their interests. Unlike the seminars, they do not
							discuss the participants' own work:
						</p>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
							<div class="bg-bg-alt p-8 rounded-lg border-l-4 border-secondary">
								<h3 class="text-xl font-semibold text-primary mb-4">Thematic Workshops</h3>
								<p class="text-base m-0 leading-relaxed">
									Focus on specific research questions, presenting recent developments,
									controversies, and debates within a single theme, such as the economics
									of relational contracts. These workshops facilitate in-depth discussions
									and knowledge sharing.
								</p>
							</div>

							<div class="bg-bg-alt p-8 rounded-lg border-l-4 border-secondary">
								<h3 class="text-xl font-semibold text-primary mb-4">Methodology Workshops</h3>
								<p class="text-base m-0 leading-relaxed">
									Concentrate on particular techniques, aiming to familiarize students
									with specific methods applicable to their research. Examples include
									experimental economics, econometrics of contracts, and qualitative
									case study techniques.
								</p>
							</div>
						</div>
					</div>

					<div class="mt-12 pt-10 border-t border-border">
						<h2 class="text-primary mb-6 pb-2 border-b border-border text-2xl">Research Seminars</h2>
						<p class="text-base sm:text-[1.05rem] leading-relaxed mb-0 text-text">
							In the seminars, the participants themselves present their research projects or
							working papers, in small groups led by seminar chairs. These sessions foster
							collective discussions, with feedback from peers and faculty members, enhancing
							the quality and direction of individual research.
						</p>
					</div>

					<div class="mt-12 pt-10 border-t border-border">
						<h2 class="text-primary mb-6 pb-2 border-b border-border text-2xl">Lunch Sessions</h2>
						<p class="text-base sm:text-[1.05rem] leading-relaxed mb-0 text-text">
							Introduced in 2012, these short sessions address key
							aspects of academic life, such as journal submission processes, job markets,
							and non-academic careers. Participants engage in discussions with experienced
							scholars, gaining valuable insights into professional development.
						</p>
					</div>

					<div class="mt-12 pt-10 border-t border-border">
						<h2 class="text-primary mb-6 pb-2 border-b border-border text-2xl">Informal Interactions</h2>
						<p class="text-base sm:text-[1.05rem] leading-relaxed mb-4 text-text">
							Beyond formal sessions, IOEA emphasizes informal interactions between participants
							and faculty. The academy organizes events to encourage networking, fostering
							collaborations that often lead to joint research projects and publications.
						</p>
						<p class="text-base sm:text-[1.05rem] leading-relaxed mb-0 text-text">
							This network effect has resulted in numerous scientific collaborations among participants.
						</p>
					</div>

					<div class="mt-10 pt-8 border-t border-border text-center">
						<a href="/sponsors" class="btn btn-secondary no-underline">View Our Sponsors</a>
					</div>
				</article>
			</div>

			<aside class="sticky top-[100px] self-start hidden lg:block">
				<Sidebar />
			</aside>
		</div>
	</div>
</section>


