<script lang="ts">
	import { dev } from '$app/env';
	import { goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	import portrait from '#lib/assets/about-portrait.jpg';
	import Clock from '#lib/components/wall/Clock.svelte';
	import {
		DONE,
		FEEL,
		HABITS,
		KATAS,
		RECORD,
		SECTIONS,
		STRENGTHS,
		TOTAL,
		type Kata
	} from '#lib/components/wall/content.js';
	import IsoGrid from '#lib/components/wall/IsoGrid.svelte';
	import Ladder from '#lib/components/wall/Ladder.svelte';
	import type { Box, Stretch } from '#lib/components/wall/layout.js';
	import Mark from '#lib/components/wall/Mark.svelte';
	import Name from '#lib/components/wall/Name.svelte';
	import SkillMap from '#lib/components/wall/SkillMap.svelte';
	import { findStory, pathTo, PROJECTS, readPath, STORIES } from '#lib/components/wall/stories.js';
	import Story from '#lib/components/wall/Story.svelte';
	import Thread from '#lib/components/wall/Thread.svelte';
	import Tile from '#lib/components/wall/Tile.svelte';
	import Tuner from '#lib/components/wall/Tuner.svelte';
	import { arrive, forgetSpots, tileSpots, turnstile } from '#lib/components/wall/turnstile.js';
	import Wall from '#lib/components/wall/Wall.svelte';
	import { boil, grain } from '#lib/grain.js';
	import { kataComponent } from '#lib/katas/index.js';
	import { count } from '#lib/katas/stepper/state.svelte.js';
	import datapoint from '#lib/work/images/datapoint-after.webp';
	import pin from '#lib/work/images/datapoint-pin.webp';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const INTRO =
		'After hours, I’m building forty small Svelte interfaces and documenting how I work with AI.';
	/** One tile moves at a time: null is a beat where everything rests. */
	const BEATS = [null, 'ai', null, 'about'] as const;
	const TONES: Record<string, 'paper' | 'ink' | 'quiet'> = {
		k1: 'paper',
		k4: 'ink',
		k6: 'ink',
		k8: 'paper',
		k9: 'ink',
		k11: 'paper'
	};

	let feel = $state({ ...FEEL });
	let scroller = $state<HTMLElement>();
	let wall = $state<ReturnType<typeof Wall>>();
	let beat = $state(0);
	let hidden = $state(false);
	let resting = $state(false);
	let naming = $state(false);
	/** The page you scroll down, when there is one. */
	let page = $state<HTMLElement>();
	/** The story whose name flies between its tile and its page. */
	let flying = $state<string>();
	/** The section whose name stays put through a change. */
	let mark = $state<string>();
	/** Where you left the wall, so Back puts you there again. */
	let left: number | undefined;
	/** The stepper can open from either Home or the Katas index. */
	let fromHome = $state(false);
	let drops = $state<Record<string, number>>({});

	const story = $derived(findStory(data.id));
	const pageTitle = $derived.by(() => {
		const name = story?.title ?? SECTIONS.find((section) => section.id === data.id)?.title;
		return data.id === 'home' ? 'Nick Richardson' : `${name} | Nick Richardson`;
	});
	const turned = $derived(BEATS[beat]);

	const link = (to: string): string => resolve('/[...path]', { path: pathTo(to) });

	// Both digits roll together, 00 11 22 to 99. Each step outlasts the 160ms roll, so none pile up. Any press takes over.
	const roll = () => {
		if (!count.running) return;
		if (prefersReducedMotion.current) {
			count.value = count.max;
			return;
		}
		if (count.value >= count.max) return;
		const wait = count.value === 0 ? 500 : 190 + 190 * (count.value / count.max) ** 3;
		const timer = setTimeout(() => (count.value = Math.min(count.value + 11, count.max)), wait);
		return () => clearTimeout(timer);
	};

	// Tiles hold still while you're pointing at them, on another page, or in another tab.
	const cycle = () => {
		if (story || hidden || resting || prefersReducedMotion.current) return;
		const current = beat;
		const timer = setTimeout(() => (beat = (current + 1) % BEATS.length), feel.hold);
		return () => clearTimeout(timer);
	};

	onMount(() => {
		const start = story ? undefined : wall?.place(wall.sectionAt(data.id));
		if (prefersReducedMotion.current) return;
		void Promise.resolve(start).then(() => scroller && arrive(scroller));
	});

	onNavigate(async (navigation) => {
		if (navigation.to?.route.id !== navigation.from?.route.id) return;
		const leaving = findStory(readPath(navigation.from?.params?.path)?.id ?? '');
		const to = readPath(navigation.to?.params?.path)?.id ?? 'home';
		const opening = findStory(to);

		// Along the wall: no page change, just travel.
		if (!leaving && !opening) {
			void navigation.complete.then(() => {
				wall?.travel(to);
				document.getElementById(`title-${to}`)?.focus({ preventScroll: true });
			});
			return;
		}
		if (!leaving) left = wall?.position();
		if (opening) {
			fromHome =
				opening.id === 'stepper' &&
				navigation.type === 'link' &&
				navigation.event.target instanceof Element &&
				!!navigation.event.target.closest('[data-tile="hero"]');
		} else if (fromHome && to === leaving?.parent) {
			// The Katas heading explicitly asks for the index, even from the home demo.
			fromHome = false;
			left = undefined;
		}
		const swap = async (): Promise<void> => {
			resting = false;
			await tick();
			if (wall && leaving) {
				// Up one level puts you back at the tile you opened. The name always goes to the start.
				const tile = fromHome ? 'hero' : leaving.tile;
				const rest = left ?? wall.sectionAt(leaving.parent);
				const resume =
					to === leaving.parent || (navigation.type === 'popstate' && left !== undefined);
				const there = resume ? wall.showing(tile, rest) : wall.sectionAt(to);
				await wall.place(there);
				if (resume) wall.lower(tile);
				await tick();
			}
			document.getElementById(`title-${to}`)?.focus({ preventScroll: true });
		};
		if (!document.startViewTransition || prefersReducedMotion.current) {
			void navigation.complete.then(swap);
			return;
		}
		// Story to story in the same section is a step sideways, so it slides. Anything else has depth.
		const sideways = opening && leaving && opening.parent === leaving.parent;
		const back = !opening || (!!leaving && STORIES.indexOf(opening) < STORIES.indexOf(leaving));
		const root = document.documentElement;
		const move = sideways ? (back ? 'previous' : 'next') : 'deeper';
		root.dataset.move = move;
		naming = !sideways;
		flying = sideways ? undefined : (opening?.id ?? leaving?.id);
		mark = opening?.parent ?? leaving?.parent;
		const { promise, resolve: ready } = Promise.withResolvers<void>();
		await new Promise(requestAnimationFrame);
		const old = page ?? scroller;
		const before = old && !sideways ? tileSpots(old) : undefined;
		let after: ReturnType<typeof tileSpots> | undefined;
		const transition = document.startViewTransition(async () => {
			ready();
			await navigation.complete;
			await swap();
			const now = page ?? scroller;
			if (now && !sideways) after = tileSpots(now);
		});
		transition.ready.then(
			() => {
				if (!before || !after) return;
				const cleanup = turnstile(before, after, back, feel.open);
				transition.finished.finally(cleanup);
			},
			() => undefined // Skipped by a newer press; the page has still changed.
		);
		transition.finished.finally(() => {
			// A newer press may already need the names.
			if (document.activeViewTransition) return;
			naming = false;
			flying = undefined;
			mark = undefined;
			if (page) forgetSpots(page);
			delete root.dataset.move;
		});
		await promise;
	});

	const onkeydown = (event: KeyboardEvent): void => {
		if (event.key !== 'Escape' || event.defaultPrevented || !story) return;
		if (fromHome) void goto(link('home'));
		else document.querySelector<HTMLAnchorElement>('.top a')?.click();
	};

	// View transition layers hang off <html>, so their timing has to live there too.
	const timing = (): (() => void) => {
		const root = document.documentElement;
		root.style.setProperty('--open', `${feel.open}ms`);
		return () => root.style.removeProperty('--open');
	};
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={story?.summary ?? `I build design systems at PMI. ${INTRO}`} />
</svelte:head>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />
<svelte:window {onkeydown} />

{#snippet heading({ section }: Stretch, live: boolean)}
	<svelte:element
		this={!live ? 'div' : section.id === 'home' ? 'h1' : 'h2'}
		class="big"
		id={live ? `title-${section.id}` : undefined}
		tabindex={live ? -1 : undefined}
		style:view-transition-name={live && mark === section.id ? 'landmark' : undefined}
	>
		{section.title}
	</svelte:element>
{/snippet}

{#snippet show(item: Kata, live: boolean)}
	{const Live = $derived(kataComponent(item.id))}
	{#if Live}
		<Live {live} />
	{:else}
		<div class="poster" style:--digits={String(item.number).length}>
			<span class="number" aria-hidden="true">{item.number}</span>
		</div>
	{/if}
{/snippet}

{#snippet onwall(box: Box, live: boolean, named: boolean)}
	{const shared = $derived({ box, live, named })}
	{const item = $derived(KATAS.find(({ number }) => `k${number}` === box.id))}
	{const habit = $derived(HABITS.find(({ id }) => id === box.id))}
	{const project = $derived(PROJECTS.find(({ id }) => id === box.id))}
	{const strength = $derived(STRENGTHS.find((candidate) => candidate.id === box.id))}
	{#if item}
		<Tile {...shared} tone="bare">
			<a class="entry" href={link(item.id)}>
				<span class="index">{String(item.number).padStart(2, '0')}</span>
				<span>
					<span
						class="subject"
						style:view-transition-name={live && !fromHome && flying === item.id
							? 'title'
							: undefined}
					>
						{item.name}
					</span>
					<span class="brief">{item.brief}</span>
				</span>
			</a>
		</Tile>
	{:else if strength}
		<Tile {...shared} tone="bare">
			<h2>{strength.title}</h2>
			<p class="strength">{strength.text}</p>
		</Tile>
	{:else if habit}
		<Tile {...shared} tone="bare">
			<div class="copy">
				<span class="meta">{habit.title}</span>
				<blockquote>“{habit.said}”</blockquote>
			</div>
		</Tile>
	{:else if project}
		<Tile
			{...shared}
			tone={project.id === 'zentra' ? 'paper' : 'photo'}
			href={link(project.id)}
			label={project.name}
			flying={flying === project.id}
			tilt={feel.tilt}
		>
			{#if project.id === 'zentra'}<Mark />{:else}<img class="shot" src={datapoint} alt="" />{/if}
		</Tile>
	{:else if box.id === 'waiting'}
		<Tile {...shared} tone="ink">
			<p class="figure">~30</p>
			<p class="waiting">customers waiting at last check</p>
		</Tile>
	{:else if box.id === 'pin'}
		<Tile {...shared} tone="next"><img class="pin" src={pin} alt="" /></Tile>
	{:else if box.id === 'dpline'}
		<Tile {...shared} tone="bare">
			<div class="copy">
				<span class="meta">Quality Counts / 2021–22</span>
				<h2>Who needs traffic data?</h2>
				<p>
					I designed DataPoint so city planners and residents could look up traffic counts on the
					same map.
				</p>
			</div>
		</Tile>
	{:else if box.id === 'zline'}
		<Tile {...shared} tone="bare">
			<div class="copy">
				<span class="meta">Allegion / 2022–23</span>
				<h2>One key, three platforms</h2>
				<p>
					For Zentra, I had to make the same access controls feel at home on the web, iOS and
					Android.
				</p>
			</div>
		</Tile>
	{:else if box.id === 'hero'}
		{const Stepper = $derived(kataComponent('stepper'))}
		<Tile
			{...shared}
			tone="next"
			href={link('stepper')}
			label="Stepper"
			flying={fromHome && flying === 'stepper'}
			busy
		>
			<div class="hero">
				{#if Stepper}<Stepper {live} />{/if}
			</div>
		</Tile>
	{:else if box.id === 'intro'}
		<Tile {...shared} tone="bare">
			<div class="copy intro">
				<h2>I build design systems at PMI.</h2>
				<p>{INTRO}</p>
				<a href={link('katas')}>Explore the katas <span aria-hidden="true">→</span></a>
			</div>
		</Tile>
	{:else if box.id === 'ai'}
		<Tile
			{...shared}
			tone="paper"
			href={link('ai')}
			label="AI log"
			turned={turned === 'ai'}
			tilt={feel.tilt}
		>
			<svg class="symbol" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
				<path d="M3 5h6v4H3zm6 4h5v4H9zm5 4h5v6h-5zm-5 6h5v4H9zm-6 4h6v4H3zm14 0h13v4H17z" />
			</svg>
			{#snippet back()}<h2>How I work with AI</h2>{/snippet}
		</Tile>
	{:else if box.id === 'about'}
		<Tile
			{...shared}
			tone="ink"
			href={link('about')}
			label="About"
			turned={turned === 'about'}
			tilt={feel.tilt}
		>
			<img class="shot portrait" src={portrait} alt="" />
			{#snippet back()}<h2>Ten years of design</h2>{/snippet}
		</Tile>
	{:else if box.id === 'editor'}
		<Tile {...shared} tone="empty" label="Isometric editor"><IsoGrid /></Tile>
	{:else if box.id === 'contact'}
		<Tile {...shared} href={link('contact')} label="Contact" tilt={feel.tilt}>
			<svg
				class="symbol"
				viewBox="0 0 32 32"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				aria-hidden="true"
			>
				<path d="M2 6h28v20H2zM2 7l14 11L30 7" />
			</svg>
		</Tile>
	{:else if box.id === 'togo'}
		<Tile {...shared} tone="bare">
			<div class="meter">
				<span class="meta">{DONE} of {TOTAL} finished</span>
				<div class="track" aria-hidden="true">
					{#each Array(TOTAL) as _, i (i)}<i class={{ done: i < DONE, current: i === DONE }}
						></i>{/each}
				</div>
			</div>
		</Tile>
	{:else if box.id === 'rule'}
		<Tile {...shared} tone="bare">
			<p class="huge">I direct, AI builds.</p>
			<p class="lead">
				When I’m learning, we switch roles. In my Svelte repo, AI can give me hints, quiz me and
				review my code. I’m supposed to write every line.
			</p>
		</Tile>
	{:else if box.id === 'thread'}
		<Tile {...shared} tone="next"><Thread /></Tile>
	{:else if box.id === 'ladder'}
		<Tile {...shared}><Ladder /></Tile>
	{:else if box.id === 'map'}
		<Tile {...shared} tone="ink"><SkillMap /></Tile>
	{:else if box.id === 'slip'}
		<Tile {...shared} tone="bare">
			<div class="copy">
				<span class="meta">Where I slipped / 10</span>
				<p>I let AI build the core of my tabs component. I’m redoing it by hand.</p>
			</div>
		</Tile>
	{:else if box.id === 'me'}
		<Tile {...shared} tone="bare">
			<p class="huge">I design it, then I build it.</p>
			<p class="lead">
				I’ve spent a decade designing software. Today I work on Catalyst, the design system at
				Project Management Institute.
			</p>
		</Tile>
	{:else if box.id === 'strengths'}
		<Tile {...shared} tone="bare">
			<ul class="strengths" role="list">
				{#each STRENGTHS as { id, title, text } (id)}
					<li>
						<h2>{title}</h2>
						<p>{text}</p>
					</li>
				{/each}
			</ul>
		</Tile>
	{:else if box.id === 'record'}
		<Tile {...shared} tone="bare">
			<ol class="record" role="list">
				{#each RECORD as job (job.from)}
					<li><span>{job.from}</span><b>{job.role}</b><span>{job.place}</span></li>
				{/each}
			</ol>
		</Tile>
	{:else if box.id === 'clock'}
		<Tile {...shared} tone="ink" label="Greater Indianapolis"><Clock /></Tile>
	{:else if box.id === 'school'}
		<Tile {...shared} label="Indiana University">
			<h2 class="school">Human-computer interaction</h2>
		</Tile>
	{:else if box.id === 'hello'}
		<Tile
			{...shared}
			tone="next"
			href="mailto:hello@bynickrich.com"
			label="hello@bynickrich.com"
			tilt={feel.tilt}
		>
			<p class="huge">Say hello</p>
			<div class="dither"></div>
		</Tile>
	{:else if box.id === 'social'}
		<Tile {...shared} tone="bare">
			<div class="social">
				<a href="https://www.linkedin.com/in/bynickrich/" rel="noreferrer">
					LinkedIn <span aria-hidden="true">→</span>
				</a>
				<a href="https://github.com/bynickrich" rel="noreferrer">
					GitHub <span aria-hidden="true">→</span>
				</a>
			</div>
		</Tile>
	{:else if box.id === 'start'}
		<Tile
			{...shared}
			tone="empty"
			href={link('home')}
			label="Back to start"
			detail=""
			tilt={feel.tilt}
		>
			<svg class="symbol" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
				<path d="M2 14h4v-4h4V6h4V2h4v4h-4v4h-4v4h20v4H10v4h4v4h4v4h-4v-4h-4v-4H6v-4H2z" />
			</svg>
		</Tile>
	{/if}
{/snippet}

<main
	class={['site', { reading: story }]}
	style:--turn="{feel.turn}ms"
	onpointerover={(event) =>
		(resting =
			event.pointerType === 'mouse' &&
			event.target instanceof Element &&
			!!event.target.closest('.tile'))}
	onpointerleave={() => (resting = false)}
	{@attach timing}
	{@attach roll}
	{@attach cycle}
>
	{#if story}
		{#key story.id}
			<Story {story} {link} tilt={feel.tilt} flying={flying === story.id} bind:page>
				{#snippet stage()}
					{#if story.kata}
						<Tile
							area="stage"
							id={fromHome ? 'hero' : story.tile}
							tone={TONES[story.tile]}
							label={kataComponent(story.id) ? undefined : `Kata ${story.kata.number}`}
							stage
						>
							{@render show(story.kata, true)}
						</Tile>
					{/if}
				{/snippet}
			</Story>
		{/key}
	{:else}
		<Wall
			sections={SECTIONS}
			curl={feel.curl}
			{naming}
			{heading}
			bind:scroller
			bind:drops
			bind:this={wall}
			tile={onwall}
		>
			{#snippet name()}<Name
					text="Nick Richardson"
					href={link('home')}
					label="Nick Richardson, home"
					as="name"
				/>{/snippet}
		</Wall>
	{/if}
	<div class="grain" aria-hidden="true" {@attach grain}><div {@attach boil}></div></div>
	{#if dev}<Tuner bind:feel onreplay={() => count.replay()} />{/if}
</main>

<style>
	@font-face {
		font-family: 'Inter Variable';
		src: url('/fonts/inter-latin-variable.woff2') format('woff2');
		font-weight: 100 900;
		font-display: swap;
	}
	@font-face {
		font-family: 'Departure Mono';
		src: url('/fonts/departure-mono-400.woff2') format('woff2');
		font-display: block;
	}

	.site {
		--ground: #1b1a18;
		--ink: #0a0a0a;
		--face: #3a3834;
		--line: #6b665e;
		--mute: #a39e94;
		--dim: #d3cfc6;
		--paper: #e3e0da;
		--ember: #ff5a1f;
		--pad: 0.875rem;
		/* The name always fits: it's about 7.2 times as wide as it is tall. */
		--above: 0.75rem;
		--name: min(4.5rem, (100vw - 2rem) / 7.2);
		--head: 1.625rem;

		position: fixed;
		inset: 0;
		background: var(--ground);
		color: var(--paper);
		font-family: 'Inter Variable', sans-serif;
	}
	/* Pages scroll the document itself, so the browser's own scrolling and history just work. */
	.reading {
		position: relative;
		min-height: 100dvh;
	}
	/* The grain from the Figma frames. Its own layer, so it stays on top of everything mid-transition. */
	.grain {
		view-transition-name: grain;
		z-index: 3;
		position: fixed;
		inset: 0;
		overflow: clip;
		pointer-events: none;
	}
	.grain div {
		width: calc(100% + 128px);
		height: calc(100% + 128px);
		background: var(--grain, none) 0 0 / var(--grain-size, 128px);
	}
	@media (forced-colors: active) {
		.grain {
			display: none;
		}
	}

	.site :global(:is(h2, .huge)),
	.big {
		font-weight: 420;
		text-wrap: balance;
	}
	/* Zero specificity, so any component can restyle these. */
	:global(:where(.site button)) {
		padding: 0;
		border: 0;
		background: none;
	}
	:global(:where(.site :is(ul, ol))) {
		margin: 0;
	}
	:global(:where(.site code)) {
		font-family: 'Departure Mono', monospace;
		font-size: 0.9em;
	}
	.site :global(h2) {
		width: fit-content;
		max-width: 11em;
		font-size: 1.375rem;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}
	.site :global(p) {
		max-width: 27rem;
	}
	.site :global(:is(h2, p) + p) {
		margin-top: 0.625rem;
	}
	.site :global(.quiet p),
	.site :global(.empty p) {
		color: var(--dim);
	}

	.site .big {
		max-width: none;
		font-size: var(--head);
		font-weight: 300;
		text-transform: lowercase;
		letter-spacing: -0.035em;
		line-height: 1.1;
		white-space: nowrap;
	}
	.big:focus {
		outline: none;
	}
	/* A kata without a live demo opens on its number. */
	.poster {
		display: flex;
		height: 100%;
	}
	.number {
		margin: 0.03em 0 0 -0.06em;
		font-family: 'Departure Mono', monospace;
		font-size: min(142cqh, 150cqw / var(--digits), 48rem);
		letter-spacing: -0.04em;
		line-height: 0.64;
	}
	/* Chapters live in their own files, so these two are shared with them. */
	.site :global(.huge) {
		max-width: 7em;
		font-size: min(19cqw, 24cqh);
		letter-spacing: -0.045em;
		line-height: 0.93;
	}
	.site .figure {
		font-family: 'Departure Mono', monospace;
		font-size: min(50cqw, 43cqh);
		color: var(--ember);
		line-height: 0.75;
	}
	.site .figure + .waiting {
		font-size: clamp(0.8125rem, 11cqw, 1.125rem);
		line-height: 1.25;
	}
	.site h2.school {
		font-size: clamp(1rem, min(14.2cqw, 23cqh), 2rem);
		hyphens: auto;
	}
	.shot {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 0 0;
	}
	.pin {
		position: absolute;
		inset: 6%;
		width: 88%;
		height: 88%;
		object-fit: contain;
	}
	.strengths {
		display: grid;
		padding: 0;
		height: 100%;
		grid-template-columns: repeat(3, 1fr);
		gap: calc(var(--pad) * 2);
	}
	.site :global(.lead) {
		position: absolute;
		inset: auto var(--pad) var(--pad);
		max-width: 24em;
		font-size: 1.125rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		line-height: 1.3;
		text-wrap: pretty;
	}
	/* Short tiles can't pin the text to the bottom without running into the headline. */
	@container (max-height: 12rem) {
		.site :global(.huge:has(+ .lead)) {
			max-width: none;
			font-size: 1.375rem;
			letter-spacing: -0.02em;
			line-height: 1.15;
		}
		.site :global(.huge + .lead) {
			position: static;
			color: inherit;
			font-size: 1rem;
			font-weight: 400;
		}
	}
	.site :global(pre) {
		overflow: auto;
		max-height: 100%;
		color: var(--dim);
		font-family: 'Departure Mono', monospace;
		font-size: 0.6875rem;
		line-height: 1.55;
		tab-size: 2;
		white-space: pre-wrap;
	}

	.hero {
		height: 100%;
		display: grid;
		--key: var(--ink);
	}
	.site :global(.two h2) {
		font-size: clamp(1rem, min(17cqw, 26cqh), 2.25rem);
		font-weight: 360;
	}
	.symbol {
		display: block;
		margin: auto;
		padding-top: 8%;
		width: 50%;
		height: 100%;
	}
	.portrait {
		object-position: 50% 50%;
		filter: grayscale(1) brightness(0.8);
		mask-image: linear-gradient(#000 48%, transparent);
	}
	.meta,
	.index,
	.record span:first-child {
		color: var(--ember);
		font-family: 'Departure Mono', monospace;
	}
	.meta {
		display: block;
		font-size: clamp(0.75rem, 3.35cqw, 1rem);
		text-transform: uppercase;
	}
	.meter {
		padding-top: 0.4em;
	}
	.track {
		display: flex;
		height: clamp(12px, 22cqh, 26px);
		margin-top: 0.65rem;
		gap: 3px;
	}
	.track i {
		flex: 1;
		background: var(--face);
	}
	.track .done {
		background: var(--ember);
	}
	.track .current,
	.dither {
		background: repeating-conic-gradient(currentColor 0 25%, transparent 0 50%) 0 0 / 6px 6px;
	}
	.track .current {
		color: var(--ember);
	}
	.social {
		display: grid;
		align-content: center;
		height: 100%;
	}
	.social a {
		width: fit-content;
		padding-block: 0.5rem;
		color: inherit;
		font-size: clamp(1.25rem, 12cqw, 2rem);
		font-weight: 340;
		text-decoration: none;
	}
	.social span {
		display: inline-block;
		rotate: -45deg;
	}
	.social span,
	.social a:hover {
		color: var(--ember);
	}
	.social a:focus-visible {
		outline-offset: -2px;
	}
	.dither {
		position: absolute;
		inset: 0 0 calc(var(--pad) * 2 + 1.25rem);
		mask-image: linear-gradient(125deg, transparent 50%, black);
	}
	.entry {
		display: flex;
		align-items: baseline;
		gap: 4cqw;
		height: 100%;
		color: inherit;
		text-decoration: none;
	}
	.index {
		font-size: min(6.5cqw, 32cqh);
		line-height: 1;
	}
	.subject {
		display: block;
		width: fit-content;
		font-size: clamp(1.125rem, min(6.2cqw, 32cqh), 2.25rem);
		line-height: 1.1;
		font-weight: 350;
		letter-spacing: -0.03em;
	}
	.brief {
		display: block;
		color: var(--dim);
		margin-top: 0.3em;
		font-size: clamp(0.8125rem, min(3.9cqw, 18cqh), 1.25rem);
		line-height: 1.3;
	}
	.entry:is(:hover, :focus-visible) .subject,
	.intro a:hover {
		color: var(--ember);
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}
	.entry:focus-visible {
		outline: 2px solid var(--paper);
		outline-offset: -2px;
	}
	.copy {
		padding: min(1rem, 8cqh) 0.5rem 0 0;
	}
	.site .copy h2,
	.copy blockquote {
		max-width: none;
		margin: 0;
		font-weight: 340;
		text-wrap: pretty;
		font-size: clamp(1.125rem, min(6.5cqw, 17cqh), 2.125rem);
		line-height: 1.16;
		letter-spacing: -0.03em;
	}
	.copy .meta {
		margin-bottom: 0.55rem;
	}
	.site .copy p {
		max-width: 43ch;
		margin: 0.55rem 0;
		font-size: clamp(0.875rem, min(4.2cqw, 10.2cqh), 1.25rem);
		line-height: 1.4;
		color: var(--dim);
	}
	.intro a {
		display: inline-block;
		padding-block: 0.2em;
		color: var(--ember);
		font-size: clamp(0.9375rem, 4cqw, 1.25rem);
		text-decoration: none;
	}
	.site:not(.reading) :global(.huge) {
		font-weight: 260;
		font-size: min(16cqw, 16cqh);
		line-height: 1;
	}
	.site:not(.reading) :global(.lead) {
		position: static;
		margin: 1.25rem 1rem 0 0;
		color: var(--dim);
		font-size: clamp(1rem, min(5.3cqw, 6.2cqh), 1.875rem);
		font-weight: 340;
	}
	.record {
		display: flex;
		height: 100%;
		flex-direction: column;
	}
	.record li {
		display: grid;
		flex: 1;
		align-content: center;
		grid-template-columns: 3.5rem 1fr;
		font-size: clamp(0.8125rem, min(3.85cqw, 4.25cqh), 1.25rem);
		line-height: 1.25;
	}
	.record b {
		font-weight: 480;
	}
	.record span {
		color: var(--dim);
	}
	.record span:last-child {
		grid-column: 2;
	}

	@container (max-height: 9.5rem) {
		.copy {
			padding-top: 0.25rem;
		}
		.site .copy p {
			margin-block: 0.35rem;
			line-height: 1.3;
		}
		.copy .meta {
			margin-bottom: 0.25rem;
		}
		.site .copy blockquote {
			font-size: 1.05rem;
		}
		.site .strength {
			font-size: 0.9375rem;
		}
	}
	@media (min-aspect-ratio: 10/11) {
		.site {
			--pad: clamp(0.875rem, 2.1vh, 1.25rem);
			--above: 1.25rem;
			--name: min(clamp(4.5rem, 12.5vh, 9rem), (100vw - 10rem) / 7.2);
			--head: clamp(1.5rem, 3.8vh, 2.5rem);
		}
		.site :global(h2) {
			font-size: clamp(1.25rem, 2.9vh, 1.75rem);
		}
		.site :global(pre) {
			font-size: clamp(0.6875rem, 1.5vh, 1rem);
		}
		.site :global(.lead) {
			font-size: clamp(1rem, 2.4vh, 1.375rem);
		}
	}

	/*
	 * Page changes, timed as in turnstile.ts: --t is one millisecond at the chosen pace.
	 * Going deeper: 0 the rest turn away, 330 the pressed tile grows, 420 the new page turns in.
	 */
	:global {
		:root {
			--t: calc(var(--open, 400ms) / 480);
			--settle: cubic-bezier(0.1, 0.9, 0.2, 1);
		}
		/* The ground and its grain never move, and the wall is what changes on top of them. */
		::view-transition-old(root) {
			display: none;
		}
		::view-transition-new(root) {
			animation: none;
		}
		::view-transition-group(*) {
			animation-duration: calc(var(--t) * 480);
			animation-delay: calc(var(--t) * 330);
			animation-timing-function: var(--settle);
			animation-fill-mode: both;
		}
		::view-transition-old(*),
		::view-transition-new(*) {
			mix-blend-mode: normal;
		}
		/* The wall is one screen and a page is many, so swap them, never stretch one into the other. */
		::view-transition-group(wall) {
			animation-duration: 1ms;
			animation-delay: calc(var(--t) * 205);
		}
		::view-transition-old(wall) {
			animation: vt-out calc(var(--t) * 200) ease-in both;
		}
		::view-transition-new(wall) {
			animation: vt-in calc(var(--t) * 300) calc(var(--t) * 420) ease-out both;
		}

		::view-transition-group(.stage) {
			z-index: 2;
		}
		::view-transition-image-pair(.tile) {
			overflow: clip;
		}
		::view-transition-old(.tile),
		::view-transition-new(.tile) {
			width: 100%;
			height: 100%;
			object-fit: none;
			object-position: 0 0;
			animation-duration: calc(var(--t) * 160);
			animation-delay: calc(var(--t) * 330);
			animation-fill-mode: both;
		}
		/* Tiles that only leave or only arrive are turned by turnstile.ts. */
		::view-transition-old(.tile):only-child,
		::view-transition-new(.tile):only-child {
			animation: none;
		}

		/* A name flies from its tile to the heading, and lands before the tile has finished growing. */
		::view-transition-group(title) {
			z-index: 3;
			animation-duration: calc(var(--t) * 420);
		}
		::view-transition-old(title),
		::view-transition-new(title) {
			height: 100%;
			width: auto;
			animation-duration: calc(var(--t) * 120);
			animation-delay: calc(var(--t) * 330);
			animation-fill-mode: both;
		}
		/*
		 * The big heading is always one level up. Going into a page, the section's small title rises
		 * and becomes it, and the name leaves over the top. Coming back, the name drops in again.
		 */
		::view-transition-group(grain) {
			z-index: 9;
		}
		::view-transition-old(grain) {
			display: none;
		}
		::view-transition-new(grain) {
			animation: none;
			mix-blend-mode: normal;
		}
		/* The bar keeps hiding whatever had scrolled under it until that has turned away. */
		::view-transition-group(bar) {
			z-index: 4;
			animation: none;
		}
		::view-transition-old(bar) {
			animation: vt-out 1ms calc(var(--t) * 340) both;
		}
		::view-transition-new(bar) {
			animation: none;
		}
		::view-transition-new(bar):only-child {
			display: none;
		}
		::view-transition-group(name) {
			z-index: 5;
		}
		::view-transition-old(name) {
			animation: vt-rise calc(var(--t) * 260) cubic-bezier(0.7, 0, 0.84, 0) both;
		}
		::view-transition-new(name) {
			animation: vt-drop calc(var(--t) * 520) calc(var(--t) * 330) var(--settle) both;
		}
		::view-transition-group(landmark) {
			z-index: 4;
			animation-duration: calc(var(--t) * 520);
		}
		::view-transition-old(landmark),
		::view-transition-new(landmark) {
			height: 100%;
			width: auto;
			animation-duration: calc(var(--t) * 200);
			animation-fill-mode: both;
		}

		/* The bend is a picture of the wall, so it goes first and comes back last. */
		::view-transition-old(bend) {
			animation: vt-out calc(var(--t) * 120) both;
		}
		::view-transition-new(bend) {
			animation: vt-in calc(var(--t) * 200) calc(var(--t) * 760) both;
		}

		/* Sideways: the whole wall steps along, and only the big heading holds still. */
		:root[data-move='next'],
		:root[data-move='previous'] {
			--way: 1;
			&::view-transition-group(wall) {
				animation-delay: calc(var(--t) * 170);
			}
			&::view-transition-old(wall) {
				animation: vt-slide-out calc(var(--t) * 170) cubic-bezier(0.7, 0, 0.84, 0) both;
			}
			&::view-transition-new(wall) {
				animation: vt-slide-in calc(var(--t) * 460) calc(var(--t) * 170) var(--settle) both;
			}
		}
		:root[data-move='previous'] {
			--way: -1;
		}
	}
	@keyframes -global-vt-rise {
		to {
			translate: 0 -110%;
		}
	}
	@keyframes -global-vt-drop {
		from {
			translate: 0 -110%;
		}
	}
	@keyframes -global-vt-out {
		to {
			opacity: 0;
		}
	}
	@keyframes -global-vt-in {
		from {
			opacity: 0;
		}
	}
	@keyframes -global-vt-slide-out {
		to {
			opacity: 0;
			translate: calc(var(--way) * -72px) 0;
		}
	}
	@keyframes -global-vt-slide-in {
		from {
			opacity: 0;
			translate: calc(var(--way) * 120px) 0;
		}
	}
</style>
