<script lang="ts">
	import desk from '#lib/assets/about-portrait.jpg';
	import Stepper from '#lib/katas/stepper/Kata.svelte';
	import after from '#lib/work/images/datapoint-after.webp';
	import before from '#lib/work/images/datapoint-before.jpg';

	import Clock from './Clock.svelte';
	import { BEATS, DONE, TOTAL, type Section } from './content';
	import IsoGrid from './IsoGrid.svelte';
	import Katas from './Katas.svelte';
	import Ladder from './Ladder.svelte';
	import Mark from './Mark.svelte';
	import SkillMap from './SkillMap.svelte';
	import Tile from './Tile.svelte';

	interface Props {
		section: Section;
		live: boolean;
		paused: boolean;
		link: (id: string) => string;
		beat: number;
		tilt: number;
	}

	let { section, live, paused, link, beat, tilt }: Props = $props();
	// Stagger each turn so only one preview moves at a time.
	const showing = (offset: number) => (beat + offset) % 6 >= 3;
</script>

{#snippet arrow()}
	<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M2 12h19m-8-8 8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.8" />
	</svg>
{/snippet}

{#if section.id === 'home'}
	<div class="home">
		<div class="profile" data-turn="intro">
			<p class="headline">I build Catalyst, the design system at PMI.</p>
			<p class="copy">After hours, I’m learning Svelte by building {TOTAL} small things.</p>
			<div class="model"><IsoGrid /></div>
		</div>
		<nav class="start" aria-label="Explore">
			<Tile
				area="hero"
				href={link('katas')}
				label="Katas"
				detail="{DONE} of {TOTAL} finished →"
				tone="paper"
				busy
				{tilt}
			>
				<Stepper {live} {paused} />
			</Tile>
			<Tile area="log" href={link('ai')} label="AI log" tone="next" turned={showing(2)} {tilt}>
				<p class="short">How I work with AI</p>
				{#snippet back()}<p class="short">Five turns that shaped this site</p>{/snippet}
			</Tile>
			<Tile area="desk" href={link('about')} label="About" tone="photo" turned={showing(0)} {tilt}>
				<img src={desk} alt="My desk in the evening" />
				{#snippet back()}<div class="clock">Indianapolis<Clock /></div>{/snippet}
			</Tile>
			<Tile area="selected" href={link('work')} label="Work" tone="ink" turned={showing(1)} {tilt}>
				<div class="logo"><Mark />Zentra</div>
				{#snippet back()}<img class="map" src={after} alt="DataPoint traffic map" />{/snippet}
			</Tile>
			<Tile area="hello" href={link('contact')} label="Contact" {tilt}>
				<p class="short">Say hello</p>
			</Tile>
		</nav>
	</div>
{:else if section.id === 'katas'}
	<Katas {link} {live} {beat} {tilt} {paused} />
{:else if section.id === 'ai'}
	<div class="split ai">
		<div class="intro" data-turn="process">
			<p class="headline">I direct. <br />AI builds.</p>
			<p class="copy">
				The first concepts for this site felt off. We found the right direction when I asked for a
				Metro panorama and took the dock out.
			</p>
			<a href={link('learning')} data-sveltekit-reset="false">
				When I’m learning, I write the code {@render arrow()}
			</a>
		</div>
		{#snippet excerpt(index: number)}
			<div class="excerpt">
				<span class="meta">0{index + 1} / 0{BEATS.length} · {BEATS[index].title}</span>
				<blockquote>“{BEATS[index].said}”</blockquote>
			</div>
		{/snippet}
		<Tile
			area="transcript"
			tone="next"
			href={link('making-of')}
			label="Making this panorama"
			detail="Read →"
			{tilt}
			turned={showing(1)}
		>
			{@render excerpt(1)}
			{#snippet back()}{@render excerpt(4)}{/snippet}
		</Tile>
	</div>
{:else if section.id === 'learning'}
	<div class="split learning">
		<div class="ladder" data-turn="ladder"><Ladder /></div>
		<Tile area="skills" tone="ink" href={link('stopwatch')} label="Read the stopwatch kata" {tilt}>
			<SkillMap />
		</Tile>
	</div>
{:else if section.id === 'work'}
	<div class="work">
		<div class="project">
			<Tile
				area="datapoint"
				tone="photo"
				href={link('datapoint')}
				label="DataPoint"
				detail="→"
				{tilt}
				turned={showing(0)}
			>
				<img src={after} alt="Redesigned DataPoint map" />
				{#snippet back()}<img src={before} alt="Original DataPoint map" />{/snippet}
			</Tile>
			<div>
				<span class="meta">Quality Counts · 2021–22</span>
				<p class="copy">
					City engineers needed traffic counts for an intersection. Residents wanted to check their
					own street. I redesigned the map for both.
				</p>
			</div>
		</div>
		<div class="project">
			<Tile
				area="zentra"
				tone="paper"
				href={link('zentra')}
				label="Zentra"
				detail="→"
				{tilt}
				turned={showing(2)}
			>
				<div class="symbol"><Mark /></div>
				{#snippet back()}<div class="wordmark">Zentra</div>{/snippet}
			</Tile>
			<div>
				<span class="meta">Allegion · 2022–23</span>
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
			<img src={desk} alt="My desk in the evening, lit by a warm lamp" />
			<figcaption class="meta">Indianapolis <Clock /></figcaption>
		</figure>
		<div class="intro" data-turn="bio">
			<p class="headline">I’ve spent a decade designing software. Now I build it, too.</p>
			<p class="copy">
				I studied human-computer interaction at Indiana University. I like the details you can’t see
				in a mockup, like where focus goes when a dialog closes.
			</p>
		</div>
		<Tile
			area="career"
			tone="ink"
			href={link('career')}
			label="My career"
			detail="→"
			{tilt}
			turned={showing(1)}
		>
			<div class="role"><span class="meta">Today · PMI</span>Design Engineer</div>
			{#snippet back()}<div class="role">
					<span class="meta">2016 · Allegion</span>Product Designer
				</div>{/snippet}
		</Tile>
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
	.split {
		height: 100%;
		display: grid;
		gap: 4cqh 6cqw;
	}

	.home {
		grid-template: 'profile wall' 100% / 34% minmax(0, 1fr);
		gap: 5cqw;
	}
	.profile {
		display: grid;
		grid-template-rows: auto auto minmax(0, 1fr);
	}
	.profile .headline {
		font-size: clamp(1.625rem, min(3.65cqw, 7.2cqh), 5rem);
	}
	.profile .copy {
		font-size: clamp(0.9375rem, min(1.85cqw, 3.5cqh), 1.75rem);
		max-width: 28ch;
	}
	.model {
		min-height: 0;
		margin-top: 2.5cqh;
	}
	.start {
		display: grid;
		grid-area: wall;
		gap: var(--gutter);
		grid-template:
			'hero hero log' minmax(0, 1fr)
			'hero hero desk' minmax(0, 1fr)
			'selected selected hello' minmax(0, 1fr);
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	.short {
		font-size: clamp(1rem, min(15.5cqw, 25cqh), 3.75rem);
		line-height: 1.05;
		letter-spacing: -0.04em;
		font-weight: 670;
		text-wrap: balance;
	}
	.logo,
	.wordmark {
		display: flex;
		gap: 0.3em;
		align-items: center;
		justify-content: center;
		height: 100%;
		font-size: min(24cqw, 54cqh);
		font-weight: 600;
		letter-spacing: -0.06em;
	}
	.logo :global(svg) {
		width: 1.14em;
		height: 1.14em;
		color: var(--ember);
	}
	.start img,
	.project img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.start .map {
		height: calc(100% - 2 * var(--pad) - 1.25rem);
	}
	.clock {
		font-size: min(13cqw, 22cqh);
		letter-spacing: -0.04em;
	}
	.clock :global(p) {
		margin-top: 0.45em;
		font-size: 1.27em;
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
	a {
		color: inherit;
		text-decoration: none;
	}
	a:focus-visible {
		outline: 2px solid var(--ember);
		outline-offset: 3px;
	}
	nav a,
	.intro a,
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

	.ai {
		grid-template: 'intro transcript' 1fr / 39% 1fr;
	}
	.intro {
		align-self: center;
	}
	.intro a {
		margin-top: 5cqh;
		justify-content: start;
		font-size: clamp(1rem, 1.9cqw, 1.625rem);
	}
	.excerpt {
		display: grid;
		height: 100%;
		grid-template-rows: auto 1fr;
		gap: 3cqh;
	}
	.excerpt .meta {
		color: var(--ink);
		font-size: clamp(0.75rem, 4.1cqw, 1.25rem);
	}
	blockquote {
		align-self: center;
		margin: 0;
		font-size: min(8.7cqw, 12cqh);
		letter-spacing: -0.04em;
		font-weight: 590;
		line-height: 1.08;
		text-wrap: pretty;
	}
	.learning {
		grid-template: 'ladder skills' minmax(0, 1fr) / 1fr 1fr;
	}
	.ladder {
		container-type: size;
	}
	.work {
		grid-template-columns: 58% 1fr;
		gap: 3.4cqw;
	}
	.project {
		display: grid;
		grid-template: 'datapoint' minmax(0, 1fr) 'caption' auto / minmax(0, 1fr);
		gap: 3cqh;
	}
	.project:nth-child(2) {
		grid-template-areas: 'zentra' 'caption';
	}
	.project .copy {
		margin-top: 1.5cqh;
	}
	.symbol {
		height: 100%;
		padding: 10cqh;
	}
	.wordmark {
		font-size: min(28cqw, 58cqh);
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
		min-height: 5.6em;
		max-width: 50ch;
	}
	.about {
		grid-template: 'photo bio' auto 'photo career' minmax(0, 1fr) / 36% 1fr;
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
	.about .intro {
		grid-area: bio;
	}
	.about .intro .headline {
		font-size: clamp(1.75rem, min(4cqw, 7.5cqh), 5rem);
		max-width: 24ch;
	}
	.about .intro .copy {
		margin-top: 2cqh;
		min-height: 0;
	}

	.role {
		font-size: min(9cqw, 45cqh);
		line-height: 1.12;
		font-weight: 590;
		letter-spacing: -0.05em;
	}
	.role .meta {
		display: block;
		margin-bottom: 0.65em;
		font-size: clamp(0.75rem, min(4cqw, 16cqh), 1.25rem);
		letter-spacing: 0;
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
			grid-template: 'profile' auto 'wall' minmax(0, 1fr) / 1fr;
			gap: 2.5cqh;
		}
		.profile .headline {
			font-size: clamp(1.25rem, min(7.3cqw, 4cqh), 2.25rem);
			max-width: 28ch;
		}
		.profile .copy,
		.model {
			display: none;
		}
		.start {
			grid-template:
				'hero hero' minmax(0, 1fr)
				'hero hero' minmax(0, 1fr)
				'log desk' minmax(0, 1fr)
				'selected hello' minmax(0, 1fr);
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.intro .headline,
		.about .intro .headline {
			font-size: clamp(1.4375rem, min(8cqw, 5cqh), 2.625rem);
		}
		.headline + .copy,
		.intro a {
			margin-top: 2cqh;
		}
		.ai {
			grid-template: 'intro' auto 'transcript' minmax(0, 1fr) / 1fr;
		}
		.ai br {
			display: none;
		}
		.ai .headline {
			max-width: none;
		}
		.learning {
			grid-template: 'ladder' 1.25fr 'skills' 1fr /1fr;
			gap: 1.75cqh;
		}
		.work {
			grid-template-columns: 1fr;
			grid-template-rows: 1.07fr 1fr;
			gap: 3cqh;
		}
		.project {
			gap: 1.25cqh;
		}
		.project .copy {
			margin-top: 0.5cqh;
			min-height: 0;
			font-size: clamp(0.875rem, 2.4cqh, 1.125rem);
			line-height: 1.28;
		}
		.about {
			grid-template: 'bio' auto 'photo' minmax(0, 1fr) 'career' max(7.75rem, 22cqh) / 1fr;
			gap: 2.5cqh;
		}
		.about figure {
			gap: 0.5rem;
		}
		.about img {
			object-position: center 59%;
		}
		.contact nav {
			flex-direction: column;
			gap: 0;
		}
		.contact .headline {
			font-size: 24cqw;
		}
		.mail {
			font-size: 7.1cqw;
		}
	}
</style>
