<script lang="ts">
	import { dev } from '$app/env';
	import { onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	import Clock from '#lib/components/wall/Clock.svelte';
	import {
		DONE,
		FEEL,
		kataPage,
		KATAS,
		kataTile,
		pathTo,
		readPath,
		RECORD,
		SECTIONS,
		STRENGTHS,
		TOTAL,
		type Kata
	} from '#lib/components/wall/content.js';
	import IsoGrid from '#lib/components/wall/IsoGrid.svelte';
	import Ladder from '#lib/components/wall/Ladder.svelte';
	import type { Box, Stretch } from '#lib/components/wall/layout.js';
	import SkillMap from '#lib/components/wall/SkillMap.svelte';
	import Tile from '#lib/components/wall/Tile.svelte';
	import Tuner from '#lib/components/wall/Tuner.svelte';
	import { tileSpots, turnstile } from '#lib/components/wall/turnstile.js';
	import Wall from '#lib/components/wall/Wall.svelte';
	import { kataComponent, kataWriteup } from '#lib/katas/index.js';
	import { count } from '#lib/katas/stepper/state.svelte.js';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const INTRO =
		'Design engineer. I’m building forty small things in Svelte and keeping a log of how I work with AI.';
	/** One tile moves at a time: null is a beat where everything rests. */
	const BEATS = [null, 'ai', null, 'about'] as const;
	const TONES: Record<string, 'paper' | 'ink' | 'quiet'> = {
		k1: 'paper',
		k4: 'ink',
		k6: 'ink',
		k8: 'paper',
		k9: 'ink',
		k11: 'ink'
	};

	let feel = $state({ ...FEEL });
	let scroller = $state<HTMLElement>();
	let wall = $state<ReturnType<typeof Wall>>();
	let beat = $state(0);
	let hidden = $state(false);
	let resting = $state(false);
	let naming = $state(false);
	/** The kata whose name flies between its tile and its page. */
	let flying = $state<string>();
	/** Where you left the wall, so Back puts you there again. */
	let left: number | undefined;

	const kata = $derived(data.kata);
	const sections = $derived(kata ? [kataPage(kata)] : SECTIONS);
	const pageTitle = $derived.by(() => {
		const name = kata?.name ?? SECTIONS.find((section) => section.id === data.id)?.title;
		return data.id === 'home' ? 'Nick Richardson' : `${name} | Nick Richardson`;
	});
	const turned = $derived(BEATS[beat]);

	const link = (to: string): string => resolve('/[...path]', { path: pathTo(to) });

	// Both digits roll together, 00 11 22 to 99. Each step outlasts the 160ms roll, so none pile up. Any press takes over.
	$effect(() => {
		if (!count.running) return;
		if (prefersReducedMotion.current) {
			count.value = count.max;
			return;
		}
		if (count.value >= count.max) return;
		const wait = count.value === 0 ? 500 : 190 + 190 * (count.value / count.max) ** 3;
		const timer = setTimeout(() => (count.value = Math.min(count.value + 11, count.max)), wait);
		return () => clearTimeout(timer);
	});

	// Tiles hold still while you're pointing at them, on another page, or in another tab.
	$effect(() => {
		if (kata || hidden || resting || prefersReducedMotion.current) return;
		const current = beat;
		const timer = setTimeout(() => (beat = (current + 1) % BEATS.length), feel.hold);
		return () => clearTimeout(timer);
	});

	onMount(() => {
		if (!kata) void wall?.place(wall.sectionAt(data.id));
	});

	onNavigate(async (navigation) => {
		if (navigation.to?.route.id !== navigation.from?.route.id) return;
		const leaving = readPath(navigation.from?.params?.path)?.kata;
		const { id: to, kata: opening } = readPath(navigation.to?.params?.path) ?? { id: 'home' };

		// Along the wall: no page change, just travel.
		if (!leaving && !opening) {
			void navigation.complete.then(() => {
				wall?.travel(to);
				document.getElementById(`title-${to}`)?.focus({ preventScroll: true });
			});
			return;
		}
		if (!leaving) left = wall?.position();
		const swap = async (): Promise<void> => {
			resting = false;
			if (!wall) return;
			const rest = left ?? wall.sectionAt('katas');
			await wall.place(opening || !leaving ? 0 : wall.showing(kataTile(leaving), rest));
			document.getElementById(`title-${opening ? to : 'katas'}`)?.focus({ preventScroll: true });
		};
		if (!document.startViewTransition || prefersReducedMotion.current) {
			void navigation.complete.then(swap);
			return;
		}
		naming = true;
		flying = opening?.id ?? leaving?.id;
		const back = !opening || (!!leaving && opening.number < leaving.number);
		const { promise, resolve: ready } = Promise.withResolvers<void>();
		await new Promise(requestAnimationFrame);
		const view = scroller;
		const before = view && tileSpots(view);
		const transition = document.startViewTransition(async () => {
			ready();
			await navigation.complete;
			await swap();
		});
		transition.ready.then(
			() => {
				if (!view || !before) return;
				const cleanup = turnstile(before, tileSpots(view), back, feel.open);
				transition.finished.finally(cleanup);
			},
			() => undefined // Skipped by a newer press; the page has still changed.
		);
		transition.finished.finally(() => {
			// A newer press may already need the names.
			if (document.activeViewTransition) return;
			naming = false;
			flying = undefined;
		});
		await promise;
	});

	const onkeydown = (event: KeyboardEvent): void => {
		if (event.key !== 'Escape' || event.defaultPrevented || !kata) return;
		document.querySelector<HTMLAnchorElement>('.flat .back')?.click();
	};

	// View transition layers hang off <html>, so their timing has to live there too.
	const timing = (): (() => void) => {
		const root = document.documentElement;
		$effect(() => root.style.setProperty('--open', `${feel.open}ms`));
		return () => root.style.removeProperty('--open');
	};
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={kata?.brief ?? INTRO} />
</svelte:head>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />
<svelte:window {onkeydown} />

{#snippet heading({ section }: Stretch, live: boolean, tall: boolean)}
	{const intro = $derived(section.lead && !tall)}
	<div class={['title', { intro, first: section.lead }]}>
		{#if kata}
			<a class="back" href={link('katas')} data-sveltekit-keepfocus aria-label="Back to all katas">
				←
			</a>
		{/if}
		<svelte:element
			this={!live ? 'div' : section.lead || kata ? 'h1' : 'h2'}
			class="big"
			id={live ? `title-${section.id}` : undefined}
			tabindex={live ? -1 : undefined}
			style:view-transition-name={live && flying === section.id ? 'title' : undefined}
		>
			{section.title}
		</svelte:element>
		{#if intro}
			<p>
				{INTRO}
			</p>
		{/if}
	</div>
{/snippet}

{#snippet show(item: Kata, live: boolean, brief: boolean)}
	{const Live = $derived(kataComponent(item.id))}
	{#if Live}
		<Live {live} />
	{:else}
		<div class="poster" style:--digits={String(item.number).length}>
			<span class="number" aria-hidden="true">{item.number}</span>
			{#if brief}<p>{item.brief}</p>{/if}
		</div>
	{/if}
{/snippet}

{#snippet page(item: Kata, box: Box, live: boolean, named: boolean)}
	{const next = $derived(KATAS[item.number])}
	{const Writeup = $derived(kataWriteup(item.id))}
	{#if box.id === 'stage'}
		<Tile
			{box}
			id={kataTile(item)}
			tone={TONES[kataTile(item)]}
			label={kataComponent(item.id) ? undefined : `Kata ${item.number}`}
			{live}
			{named}
			stage
		>
			{@render show(item, live, false)}
		</Tile>
	{:else if box.id === 'code'}
		<Tile {box} tone="ink" label="From my practice repo" {live} {named}>
			<pre>{item.code}</pre>
		</Tile>
	{:else if box.id === 'brief'}
		<Tile {box} label={item.note} {live} {named}>
			<h2>The brief</h2>
			<p>{item.brief}</p>
			<p>{item.idea}</p>
		</Tile>
	{:else if box.id === 'write'}
		<Tile {box} tone={Writeup ? 'quiet' : 'empty'} {live} {named}>
			{#if Writeup}<Writeup />{:else}<h2 class="unwritten">Write-up to come</h2>{/if}
		</Tile>
	{:else if next}
		<Tile
			{box}
			id={kataTile(next)}
			tone="next"
			href={link(next.id)}
			label="Next"
			tilt={feel.tilt}
			{live}
			{named}
		>
			<h2 style:view-transition-name={live && flying === next.id ? 'title' : undefined}>
				{next.name}
			</h2>
		</Tile>
	{:else}
		<Tile {box} tone="next" href={link('katas')} label="Back" tilt={feel.tilt} {live} {named}>
			<h2>All katas</h2>
		</Tile>
	{/if}
{/snippet}

{#snippet onwall(box: Box, live: boolean, named: boolean)}
	{const shared = $derived({ box, live, named })}
	{const item = $derived(KATAS.find((candidate) => kataTile(candidate) === box.id))}
	{const strength = $derived(STRENGTHS.find((candidate) => candidate.id === box.id))}
	{#if item}
		<Tile
			{...shared}
			tone={TONES[box.id]}
			href={link(item.id)}
			label={item.name}
			tilt={feel.tilt}
			busy={!!kataComponent(item.id)}
		>
			{@render show(item, live, true)}
		</Tile>
	{:else if strength}
		<Tile {...shared}>
			<h2>{strength.title}</h2>
			<p>{strength.text}</p>
		</Tile>
	{:else if box.id === 'hero'}
		{const Stepper = $derived(kataComponent('stepper'))}
		<Tile {...shared} tone="paper" busy>
			<div class="hero">
				<div class="fill">
					{#if Stepper}<Stepper {live} />{/if}
				</div>
				<p class="caption"><span>Katas</span><span>{DONE} of {TOTAL} finished</span></p>
				<a class="start" href={link('katas')} data-sveltekit-keepfocus>
					<span>Start here</span><span>→</span>
				</a>
			</div>
		</Tile>
	{:else if box.id === 'ai'}
		<Tile {...shared} href={link('ai')} label="AI log" turned={turned === 'ai'} tilt={feel.tilt}>
			<h2>How I work with AI</h2>
			{#snippet back()}<h2>AI teaches, I type</h2>{/snippet}
		</Tile>
	{:else if box.id === 'about'}
		<Tile
			{...shared}
			href={link('about')}
			label="About"
			turned={turned === 'about'}
			tilt={feel.tilt}
		>
			<h2>I design it, then I build it</h2>
			{#snippet back()}<h2>Ten years of design</h2>{/snippet}
		</Tile>
	{:else if box.id === 'editor'}
		<Tile {...shared} tone="empty" label="Isometric editor"><IsoGrid /></Tile>
	{:else if box.id === 'contact'}
		<Tile {...shared} href={link('contact')} label="Contact" tilt={feel.tilt}>
			<h2>Say hello</h2>
		</Tile>
	{:else if box.id === 'togo'}
		<Tile {...shared} tone="empty">
			<h2>{TOTAL - KATAS.length} to go</h2>
			<p>Each one is a small piece of interface, built in Svelte in about half an hour.</p>
		</Tile>
	{:else if box.id === 'rule'}
		<Tile {...shared} tone="paper">
			<p class="huge">AI teaches, I type</p>
			<p class="lead">
				In my Svelte repo it can hint, quiz me and review. It can’t write the answer unless I say
				“drive”.
			</p>
		</Tile>
	{:else if box.id === 'ladder'}
		<Tile {...shared}><Ladder /></Tile>
	{:else if box.id === 'map'}
		<Tile {...shared} tone="ink"><SkillMap /></Tile>
	{:else if box.id === 'log'}
		<Tile {...shared} label="December 2026">
			<h2>Wrote the teacher its rules</h2>
			<p>It now has a rulebook, a map of what I know and a bank of forty katas.</p>
		</Tile>
	{:else if box.id === 'slip'}
		<Tile {...shared} label="December 2026">
			<h2>Where it slipped</h2>
			<p>I had AI build the core of kata 10, so I’m redoing that one by hand.</p>
		</Tile>
	{:else if box.id === 'me'}
		<Tile {...shared} tone="paper">
			<p class="huge">I design it, then I build it</p>
			<p class="lead">
				I’ve spent the past decade designing software. These days, I also build it.
			</p>
		</Tile>
	{:else if box.id === 'record'}
		<Tile {...shared}>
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
			<h2>Human-computer interaction</h2>
		</Tile>
	{:else if box.id === 'hello'}
		<Tile
			{...shared}
			tone="next"
			href="https://www.linkedin.com/in/bynickrich/"
			label="LinkedIn"
			tilt={feel.tilt}
		>
			<p class="huge">Say hello</p>
		</Tile>
	{:else if box.id === 'github'}
		<Tile {...shared} href="https://github.com/bynickrich" label="GitHub" tilt={feel.tilt}>
			<h2>See the code</h2>
		</Tile>
	{:else if box.id === 'start'}
		<Tile {...shared} tone="empty" href={link('home')} label="Back" detail="←" tilt={feel.tilt}>
			<h2>To the start</h2>
		</Tile>
	{/if}
{/snippet}

<main
	class="site"
	style:--turn="{feel.turn}ms"
	onpointerover={(event) =>
		(resting =
			event.pointerType === 'mouse' &&
			event.target instanceof Element &&
			!!event.target.closest('.tile'))}
	onpointerleave={() => (resting = false)}
	{@attach timing}
>
	<Wall {sections} curl={feel.curl} {naming} {heading} bind:scroller bind:this={wall}>
		{#snippet tile(box, live, named)}
			{#if kata}{@render page(kata, box, live, named)}{:else}{@render onwall(box, live, named)}{/if}
		{/snippet}
	</Wall>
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

		position: fixed;
		inset: 0;
		background: var(--ground);
		color: var(--paper);
		font-family: 'Inter Variable', sans-serif;
	}
	/* The grain from the Figma frames. */
	.site::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0.09;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 3 -1'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23n)'/%3E%3C/svg%3E");
	}

	.site :global(h2),
	.big,
	.huge {
		font-weight: 700;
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
	.unwritten {
		color: var(--mute);
	}

	.title {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		padding-top: 1rem;
	}
	.site .big {
		max-width: none;
		font-size: 2.25rem;
		letter-spacing: -0.035em;
		line-height: 1.1;
		white-space: nowrap;
	}
	.big:focus {
		outline: none;
	}
	.back {
		color: var(--mute);
		font-size: 2rem;
		line-height: 1;
		text-decoration: none;
	}
	.back:hover {
		color: var(--paper);
	}
	.back:focus-visible {
		outline: 3px solid var(--paper);
	}

	/* Until a kata moves in, its number fills the tile and wide or tall tiles add the brief. */
	.poster {
		display: flex;
		height: 100%;
		justify-content: space-between;
		gap: 1rem;
	}
	.number {
		margin: 0.03em 0 0 -0.06em;
		font-family: 'Departure Mono', monospace;
		font-size: min(142cqh, 150cqw / var(--digits), 26rem);
		letter-spacing: -0.04em;
		line-height: 0.64;
	}
	.poster p {
		display: none;
	}
	@container (min-width: 17rem) and (min-height: 7.5rem) {
		.poster .number {
			font-size: min(142cqh, 76cqw / var(--digits), 26rem);
		}
		.poster p {
			display: block;
			width: 46cqw;
			margin: 0;
		}
	}
	@container (max-aspect-ratio: 11/10) and (min-height: 15rem) and (min-width: 9rem) {
		.poster {
			flex-direction: column;
		}
		.poster .number {
			font-size: min(80cqh, 150cqw / var(--digits), 26rem);
		}
		.poster p {
			display: block;
			width: auto;
			margin: 0;
		}
	}
	.huge {
		max-width: 7em;
		font-size: min(19cqw, 24cqh);
		letter-spacing: -0.045em;
		line-height: 0.93;
	}
	.lead {
		position: absolute;
		inset: auto var(--pad) var(--pad);
		max-width: 24em;
		font-size: 1.125rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		line-height: 1.3;
		text-wrap: pretty;
	}
	pre {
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
		display: flex;
		height: 100%;
		flex-direction: column;
		gap: 1rem;
	}
	.fill {
		min-height: 0;
		flex: 1;
		container-type: size;
	}
	.site .caption,
	.start {
		display: flex;
		max-width: none;
		margin: 0;
		justify-content: space-between;
		color: inherit;
		font-weight: 700;
		letter-spacing: -0.01em;
		text-decoration: none;
	}
	.start {
		margin: 0 calc(var(--pad) * -1) calc(var(--pad) * -1);
		padding: 1rem var(--pad);
		background: var(--ember);
	}
	.start span:last-child {
		transition: transform 260ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	.start:active span:last-child {
		transform: translateX(6px);
	}
	.start:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: -6px;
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
		line-height: 1.25rem;
	}
	.record li + li {
		border-top: 1px solid var(--line);
	}
	.record span {
		color: var(--dim);
	}
	.record span:last-child {
		grid-column: 2;
	}

	@media (min-aspect-ratio: 10/11) {
		.site {
			--pad: clamp(0.875rem, 2.1vh, 1.25rem);
		}
		.site :global(h2) {
			font-size: clamp(1.25rem, 2.9vh, 1.75rem);
		}
		.title {
			gap: 1.25rem;
			padding-top: 2.6vh;
		}
		.site .big {
			font-size: clamp(2.25rem, 6.2vh, 4rem);
			letter-spacing: -0.04em;
		}
		.back {
			font-size: clamp(2rem, 5vh, 3rem);
		}
		.intro {
			display: block;
			width: 21.5rem;
		}
		.site .intro .big {
			margin-left: -0.1875rem;
			line-height: 1;
			white-space: normal;
		}
		.intro p {
			max-width: 18.75rem;
			margin-top: 1.25rem;
			color: var(--dim);
		}
		pre {
			font-size: clamp(0.6875rem, 1.5vh, 1rem);
		}
		.lead {
			font-size: clamp(1rem, 2.4vh, 1.375rem);
		}
	}

	/* The pressed tile grows into its page while the rest swing away. */
	:global {
		::view-transition-group(*) {
			animation-duration: var(--open);
			animation-timing-function: cubic-bezier(0.1, 0.9, 0.2, 1);
		}
		::view-transition-group(.stage) {
			z-index: 2;
		}
		::view-transition-group(.next) {
			z-index: 1;
		}
		::view-transition-image-pair(.tile) {
			overflow: clip;
		}
		::view-transition-old(root),
		::view-transition-new(root) {
			animation-duration: calc(var(--open) * 0.4);
		}
		::view-transition-old(.tile),
		::view-transition-new(.tile) {
			width: 100%;
			height: 100%;
			object-fit: none;
			object-position: 0 0;
			mix-blend-mode: normal;
			animation-duration: calc(var(--open) * 0.35);
		}
		::view-transition-old(.tile) {
			animation-fill-mode: both;
		}
		/* Tiles that only leave or only arrive are swung by turnstile.ts. */
		::view-transition-old(.tile):only-child,
		::view-transition-new(.tile):only-child {
			animation: none;
		}
		/* The bend is a picture of the wall, so it goes first and comes back last. */
		::view-transition-old(bend) {
			animation-duration: calc(var(--open) * 0.2);
		}
		::view-transition-new(bend) {
			animation-duration: calc(var(--open) * 0.4);
			animation-delay: calc(var(--open) * 0.8);
			animation-fill-mode: both;
		}
		/* A kata's name flies up to become the page's heading. */
		::view-transition-group(title) {
			z-index: 3;
		}
		::view-transition-old(title),
		::view-transition-new(title) {
			animation-duration: calc(var(--open) * 0.25);
		}
	}
</style>
