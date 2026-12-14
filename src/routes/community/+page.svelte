<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import SEO from '#lib/components/SEO.svelte';
</script>

<SEO
	title="The Community"
	description="Join the vibrant IOEA community of scholars and researchers in institutional and organizational economics."
/>

<PageHeader title="The Community" />

<section class="section-space">
	<div class="container">
		<div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
			<div class="main-content">
				<article>
					<p class="text-lg sm:text-xl font-medium text-text mb-10 leading-relaxed">
						The IOEA community brings together scholars from around the world who share
						a passion for institutional and organizational economics. Our alumni network
						spans continents and generations of researchers.
					</p>

					<div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-16">
						<div class="bg-white border border-border p-5 rounded-lg text-center">
							<span class="block font-serif text-[2.2rem] font-semibold leading-none mb-2 text-primary-dark">1200+</span>
							<span class="text-[0.8rem] font-bold uppercase tracking-[0.09em] text-text-light">Alumni Worldwide</span>
						</div>
						<div class="bg-white border border-border p-5 rounded-lg text-center">
							<span class="block font-serif text-[2.2rem] font-semibold leading-none mb-2 text-primary-dark">20+</span>
							<span class="text-[0.8rem] font-bold uppercase tracking-[0.09em] text-text-light">Years of Excellence</span>
						</div>
						<div class="bg-white border border-border p-5 rounded-lg text-center">
							<span class="block font-serif text-[2.2rem] font-semibold leading-none mb-2 text-primary-dark">50+</span>
							<span class="text-[0.8rem] font-bold uppercase tracking-[0.09em] text-text-light">Countries Represented</span>
						</div>
						<div class="bg-white border border-border p-5 rounded-lg text-center">
							<span class="block font-serif text-[2.2rem] font-semibold leading-none mb-2 text-primary-dark">100+</span>
							<span class="text-[0.8rem] font-bold uppercase tracking-[0.09em] text-text-light">Faculty Members</span>
						</div>
					</div>

					<h2 class="text-primary text-2xl mb-6 pb-2 border-b border-border">Who We Are</h2>
					<p class="text-base sm:text-[1.05rem] leading-relaxed mb-10 text-text">
						The IOEA community includes doctoral students, post-doctoral researchers,
						junior faculty, and established scholars who have participated in or contributed
						to our summer school over the years.
					</p>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
						<a href="/community/faculty" class="bg-white p-8 rounded-lg border border-border transition-all duration-200 no-underline hover:border-primary">
							<h3 class="text-primary mb-3 text-xl font-semibold">The Faculty</h3>
							<p class="text-text m-0 text-base leading-relaxed">Meet the renowned scholars who teach at IOEA.</p>
						</a>
						<a href="/community/organizers" class="bg-white p-8 rounded-lg border border-border transition-all duration-200 no-underline hover:border-primary">
							<h3 class="text-primary mb-3 text-xl font-semibold">The Organizers</h3>
							<p class="text-text m-0 text-base leading-relaxed">The team behind the IOEA summer school.</p>
						</a>
						<a href="/community/alumni" class="bg-white p-8 rounded-lg border border-border transition-all duration-200 no-underline hover:border-primary">
							<h3 class="text-primary mb-3 text-xl font-semibold">Alumni Network</h3>
							<p class="text-text m-0 text-base leading-relaxed">Connect with former IOEA participants.</p>
						</a>
						<a href="/community/testimonials" class="bg-white p-8 rounded-lg border border-border transition-all duration-200 no-underline hover:border-primary">
							<h3 class="text-primary mb-3 text-xl font-semibold">Testimonials</h3>
							<p class="text-text m-0 text-base leading-relaxed">Hear from past participants about their experience.</p>
						</a>
					</div>

					<div class="mt-16 p-8 bg-bg-alt border border-border rounded-lg">
						<h2 class="mt-0 mb-3 text-[1.6rem] font-semibold text-primary-dark">Join the Community</h2>
						<p class="max-w-[640px] mb-6 text-base leading-relaxed text-text">
							Stay connected with the IOEA community by subscribing to our mailing list.
							You'll receive updates about upcoming sessions, community news, and opportunities
							for collaboration.
						</p>
						<a href="/community/join" class="btn btn-secondary no-underline">Subscribe</a>
					</div>
				</article>
			</div>

			<aside class="sticky top-[100px] self-start hidden lg:block">
				<Sidebar />
			</aside>
		</div>
	</div>
</section>


