<script lang="ts">
	import desk from '#lib/assets/about-portrait.jpg';
	import after from '#lib/work/images/datapoint-after.webp';
	import before from '#lib/work/images/datapoint-before.jpg';

	import Clock from './Clock.svelte';
	import { RECORD, TOTAL, type Section } from './content';
	import IsoGrid from './IsoGrid.svelte';
	import Katas from './Katas.svelte';
	import Ladder from './Ladder.svelte';
	import Mark from './Mark.svelte';
	import SkillMap from './SkillMap.svelte';
	import Thread from './Thread.svelte';
	import Wipe from './Wipe.svelte';

	interface Props {
		section: Section;
		live: boolean;
		link: (id: string) => string;
		flying?: string;
	}

	let { section, live, link, flying }: Props = $props();
</script>

{#snippet arrow()}
	<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M2 12h19m-8-8 8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.8" />
	</svg>
{/snippet}

{#if section.id === 'home'}
	<div class="home">
		<div class="intro" data-turn="intro">
			<p class="headline">I build Catalyst, the design system at PMI.</p>
			<p class="copy">
				After hours, I’m learning Svelte through {TOTAL} small builds and tracking
				<a href={link('ai')} data-sveltekit-reset="false">how I use AI</a>.
			</p>
		</div>
		<div class="model" data-turn="model">
			<IsoGrid />
		</div>
		<nav aria-label="Explore" data-turn="explore">
			{#each [['katas', 'Svelte katas'], ['work', 'Selected work'], ['about', 'About me'], ['contact', 'Contact']] as [id, title] (id)}
				<a href={link(id)} data-sveltekit-reset="false">{title}{@render arrow()}</a>
			{/each}
		</nav>
	</div>
{:else if section.id === 'katas'}
	<Katas {link} {live} {flying} />
{:else if section.id === 'ai'}
	<div class="conversation" data-turn="thread"><Thread /></div>
{:else if section.id === 'learning'}
	<div class="learning">
		<div data-turn="ladder"><Ladder /></div>
		<div data-turn="map"><SkillMap /></div>
	</div>
{:else if section.id === 'work'}
	<div class="work">
		<div class="project" data-turn="datapoint">
			<figure>
				<Wipe
					{before}
					{after}
					{live}
					label="Compare the original DataPoint map with the redesign"
				/>
			</figure>
			<div>
				<span class="meta">Quality Counts · 2021–22</span>
				<a href={link('datapoint')} data-sveltekit-reset="false">
					<span style:view-transition-name={live && flying === 'datapoint' ? 'title' : undefined}>
						DataPoint
					</span>{@render arrow()}
				</a>
				<p class="copy">
					City engineers needed traffic counts for an intersection. Residents wanted to check their
					own street. I redesigned the map for both.
				</p>
			</div>
		</div>
		<div class="project zentra" data-turn="zentra">
			<div class="symbol"><Mark /></div>
			<div>
				<span class="meta">Allegion · 2022–23</span>
				<a href={link('zentra')} data-sveltekit-reset="false">
					<span style:view-transition-name={live && flying === 'zentra' ? 'title' : undefined}>
						Zentra
					</span>{@render arrow()}
				</a>
				<p class="copy">
					I designed a single way to manage building access, from the front gate to the apartment
					door.
				</p>
			</div>
		</div>
	</div>
{:else if section.id === 'about'}
	<div class="about">
		<figure data-turn="desk">
			<img src={desk} alt="My desk in the evening, lit by a warm lamp" width="1200" height="1800" />
			<figcaption class="meta">Greater Indianapolis <Clock /></figcaption>
		</figure>
		<div class="bio" data-turn="bio">
			<p class="headline">I’ve spent a decade designing software. Now I build it, too.</p>
			<p class="copy">
				I studied human-computer interaction at Indiana University. I like the details you can’t see
				in a mockup, like where focus goes when a dialog closes.
			</p>
		</div>
		<ol role="list" data-turn="career">
			{#each RECORD as job (job.from)}
				<li>
					<span class="meta">{job.from}</span>
					<div><b>{job.role}</b><span>{job.place}</span></div>
				</li>
			{/each}
		</ol>
	</div>
{:else if section.id === 'contact'}
	<div class="contact" data-turn="contact">
		<div>
			<p class="headline">Say hello.</p>
			<a class="mail" href="mailto:hello@bynickrich.com">hello@bynickrich.com {@render arrow()}</a>
		</div>
		<nav aria-label="Elsewhere">
			<a href="https://www.linkedin.com/in/bynickrich/" rel="noreferrer">
				LinkedIn {@render arrow()}
			</a>
			<a href="https://github.com/bynickrich" rel="noreferrer">GitHub {@render arrow()}</a>
			<a href={link('home')} data-sveltekit-reset="false">Back to the start {@render arrow()}</a>
		</nav>
	</div>
{/if}

<style>
	.home,
	.work,
	.about,
	.contact,
	.learning {
		height: 100%;
		display: grid;
		gap: 4cqh 6cqw;
	}
	.home {
		grid-template: 'intro model' minmax(0, 1fr) 'links model' auto / 42% 1fr;
	}
	.intro {
		grid-area: intro;
		align-self: center;
	}
	.headline {
		max-width: 16ch;
		font-size: clamp(2.125rem, min(5.2cqw, 9.6cqh), 6.5rem);
		line-height: 1.02;
		letter-spacing: -0.052em;
		font-weight: 620;
		text-wrap: balance;
	}
	.copy {
		max-width: 38ch;
		font-size: clamp(1rem, min(1.98cqw, 3.8cqh), 1.875rem);
		line-height: 1.4;
		color: var(--dim);
		letter-spacing: -0.015em;
	}
	.headline + .copy {
		margin-top: 3.8cqh;
	}
	.model {
		grid-area: model;
		min-height: 0;
	}
	a {
		color: inherit;
		text-decoration: none;
	}
	a:focus-visible {
		outline: 2px solid var(--ember);
		outline-offset: 3px;
	}
	.copy a {
		text-decoration: underline;
		text-decoration-color: var(--mute);
		text-underline-offset: 0.18em;
	}
	nav {
		grid-area: links;
	}
	nav a,
	.project a,
	.mail {
		display: flex;
		gap: 0.75em;
		align-items: center;
		justify-content: space-between;
		letter-spacing: -0.035em;
		line-height: 1.1;
		font-weight: 560;
	}
	nav a {
		border-top: 1px solid var(--line);
		min-height: clamp(2.75rem, 9.3cqh, 6.5rem);
		font-size: clamp(1.125rem, min(2.25cqw, 4.2cqh), 2.5rem);
	}
	.arrow {
		width: 1.2em;
		height: 1.2em;
		color: var(--ember);
	}
	a:is(:hover, :focus-visible) {
		color: var(--ember);
	}
	@media (prefers-reduced-motion: no-preference) {
		a .arrow {
			transition: translate 230ms cubic-bezier(0.17, 0.8, 0.22, 1);
		}
		a:is(:hover, :focus-visible) .arrow {
			translate: 0.2em 0;
		}
	}
	.conversation {
		height: 100%;
	}
	.learning {
		grid-template-columns: 1fr 1fr;
		gap: 7cqw;
	}
	.learning > div {
		container-type: size;
	}
	.work {
		grid-template-columns: 58% 1fr;
	}
	.project {
		position: relative;
		display: grid;
		min-height: 0;
		grid-template-rows: minmax(0, 1fr) auto;
		gap: 4cqh;
	}
	figure {
		position: relative;
		min-height: 0;
	}
	.symbol {
		min-height: 0;
		color: var(--ember);
		padding: 3cqh;
	}
	.project a {
		font-size: clamp(2rem, min(4.6cqw, 9cqh), 5.5rem);
		margin: 0.18em 0 0.28em;
	}
	.project a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.project figure {
		z-index: 1;
	}
	.meta {
		color: var(--mute);
		font:
			clamp(0.8125rem, 1.3cqw, 1.25rem) 'Departure Mono',
			monospace;
	}
	.project .copy,
	.about .copy {
		font-size: clamp(0.9375rem, min(1.78cqw, 3.55cqh), 1.625rem);
		min-height: 4.2em;
		max-width: 50ch;
	}
	.about {
		grid-template: 'photo bio' auto 'photo jobs' minmax(0, 1fr) / 36% 1fr;
		gap: 5cqh 6cqw;
	}
	.about figure {
		grid-area: photo;
		display: grid;
		grid-template-rows: 1fr auto;
		gap: 0.75rem;
	}
	.about img {
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: cover;
	}
	figcaption {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}
	.bio {
		grid-area: bio;
	}
	.bio .headline {
		font-size: clamp(1.75rem, min(4cqw, 7.5cqh), 5rem);
		max-width: 24ch;
	}
	.bio .copy {
		margin-top: 2cqh;
		min-height: 0;
	}
	ol {
		grid-area: jobs;
		display: grid;
		grid-template-rows: repeat(6, 1fr);
	}
	li {
		display: grid;
		grid-template-columns: 12% 1fr;
		align-items: center;
		gap: 2cqw;
		border-top: 1px solid var(--line);
		font-size: clamp(0.875rem, min(1.68cqw, 3.4cqh), 1.5rem);
		line-height: 1.25;
	}
	li b,
	li div span {
		display: block;
	}
	li div span {
		color: var(--dim);
		font-size: max(0.8125rem, 0.85em);
	}
	li:first-child .meta {
		color: var(--ember);
	}
	.contact {
		grid-template: 'message' 1fr 'links' auto / 1fr;
		align-items: center;
	}
	.contact .headline {
		font-size: min(20cqw, 37cqh);
		letter-spacing: -0.07em;
	}
	.mail {
		width: fit-content;
		font-size: min(6.5cqw, 10cqh);
		color: var(--ember);
		margin-top: 0.45em;
	}
	.mail:hover {
		text-decoration: underline;
		text-underline-offset: 0.14em;
	}
	.contact nav {
		display: flex;
		gap: 4cqw;
	}
	.contact nav a {
		flex: 1;
	}
	.contact .arrow {
		rotate: -45deg;
	}
	.contact nav a:last-child .arrow {
		rotate: 180deg;
	}
	@container (width < 40rem) {
		.home {
			grid-template: 'intro' auto 'model' minmax(0, 1fr) 'links' auto / 1fr;
			gap: 1.5cqh;
		}
		.headline {
			font-size: clamp(1.625rem, min(9.3cqw, 5.4cqh), 3.5rem);
			max-width: 24ch;
		}
		.headline + .copy {
			margin-top: 1.6cqh;
		}
		.copy {
			font-size: clamp(0.9375rem, 4.5cqw, 1.25rem);
			max-width: 45ch;
		}
		nav a {
			min-height: clamp(2.5rem, 6.9cqh, 4rem);
		}
		.learning {
			grid-template-columns: 1fr;
			grid-template-rows: 1fr 1fr;
			gap: 5cqh;
		}
		.work {
			grid-template-columns: 1fr;
			grid-template-rows: 60% 1fr;
			gap: 4cqh;
		}
		.project {
			gap: 2cqh;
		}
		.project a {
			font-size: clamp(1.5rem, 8cqw, 2.5rem);
		}
		.project .copy,
		.about .copy {
			min-height: 0;
			font-size: clamp(0.875rem, min(4.4cqw, 2.6cqh), 1.125rem);
			line-height: 1.32;
		}
		.zentra {
			grid-template: auto / 27% 1fr;
			align-items: center;
			gap: 6cqw;
			border-top: 1px solid var(--line);
		}
		.symbol {
			padding: 0;
		}
		.about {
			grid-template: 'photo bio' auto 'jobs jobs' 1fr / 30% 1fr;
			gap: 3cqh 4cqw;
		}
		.about figure {
			grid-template-rows: minmax(0, 1fr);
		}
		.about img {
			position: absolute;
			inset: 0;
		}
		.about figcaption {
			display: none;
		}
		.bio .headline {
			font-size: clamp(1.125rem, min(6.5cqw, 4.5cqh), 2rem);
		}
		li {
			grid-template-columns: 3rem 1fr;
			font-size: clamp(0.9375rem, 4.4cqw, 1.25rem);
		}
		.contact nav {
			display: block;
		}
		.mail {
			font-size: 7.5cqw;
		}
	}
</style>
