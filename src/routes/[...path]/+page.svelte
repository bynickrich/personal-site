<script lang="ts">
	import { dev } from '$app/env';
	import { onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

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

	/** Share links need absolute URLs, and the prerenderer doesn't know the real origin. */
	const SITE = 'https://bynickrich.com';
	const INTRO =
		'I’m building forty small things in Svelte and keeping a log of how I work with AI.';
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
	let drops = $state<Record<string, number>>({});

	const story = $derived(findStory(data.id));
	const pageTitle = $derived.by(() => {
		const name = story?.title ?? SECTIONS.find((section) => section.id === data.id)?.title;
		return data.id === 'home' ? 'Nick Richardson' : `${name} | Nick Richardson`;
	});
	const turned = $derived(BEATS[beat]);
	const description = $derived(story?.summary ?? `Design engineer. ${INTRO}`);
	const canonical = $derived(`${SITE}/${pathTo(data.id)}`);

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
		if (story || hidden || resting || prefersReducedMotion.current) return;
		const current = beat;
		const timer = setTimeout(() => (beat = (current + 1) % BEATS.length), feel.hold);
		return () => clearTimeout(timer);
	});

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
		const swap = async (): Promise<void> => {
			resting = false;
			await tick();
			if (wall && leaving) {
				// Up one level puts you back at the tile you opened. The name always goes to the start.
				const rest = left ?? wall.sectionAt(leaving.parent);
				const there = to === leaving.parent ? wall.showing(leaving.tile, rest) : wall.sectionAt(to);
				await wall.place(there);
				if (to === leaving.parent) wall.lower(leaving.tile);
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
		document.querySelector<HTMLAnchorElement>('.top a')?.click();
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
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Nick Richardson" />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content="{SITE}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="Nick Richardson, design engineer: a wall of tiles in grey, paper and orange."
	/>
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />
<svelte:window {onkeydown} />

{#snippet heading({ section }: Stretch, live: boolean, tall: boolean)}
	{const intro = $derived(section.lead && !tall)}
	<div class={['title', { intro, first: section.lead }]}>
		<svelte:element
			this={live ? 'h2' : 'div'}
			class="big"
			id={live ? `title-${section.id}` : undefined}
			tabindex={live ? -1 : undefined}
			style:view-transition-name={live && mark === section.id ? 'landmark' : undefined}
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

{#snippet onwall(box: Box, live: boolean, named: boolean)}
	{const shared = $derived({ box, live, named })}
	{const item = $derived(KATAS.find(({ number }) => `k${number}` === box.id))}
	{const habit = $derived(HABITS.find(({ id }) => id === box.id))}
	{const project = $derived(PROJECTS.find(({ id }) => id === box.id))}
	{const strength = $derived(STRENGTHS.find((candidate) => candidate.id === box.id))}
	{#if item}
		<Tile
			{...shared}
			tone={TONES[box.id]}
			href={link(item.id)}
			label={item.name}
			flying={flying === item.id}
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
	{:else if habit}
		<Tile {...shared}>
			<h2>{habit.title}</h2>
			<p>“{habit.said}”</p>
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
			<p class="huge figure">30</p>
			<p>customers or so waiting to start, last time I asked.</p>
		</Tile>
	{:else if box.id === 'pin'}
		<Tile {...shared} tone="next"><img class="pin" src={pin} alt="" /></Tile>
	{:else if box.id === 'dpline'}
		<Tile {...shared}>
			<h2>Quality Counts’ first production software</h2>
			<p>I was the only designer.</p>
		</Tile>
	{:else if box.id === 'zline'}
		<Tile {...shared}>
			<h2>Share the brand, respect each platform</h2>
			<p>One product for web, iOS and Android at Allegion.</p>
		</Tile>
	{:else if box.id === 'words'}
		<Tile {...shared}>
			<h2>Say it in words</h2>
			<p>People couldn’t read the icons, so I gave the important ones labels.</p>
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
			{#snippet back()}<h2>I direct, it builds</h2>{/snippet}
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
			<p class="huge">I direct, AI builds</p>
			<p class="lead">
				Unless I’m learning. Then it teaches and I type: in my Svelte repo it can hint, quiz me and
				review, but it can’t write the answer.
			</p>
		</Tile>
	{:else if box.id === 'thread'}
		<Tile {...shared} tone="next"><Thread /></Tile>
	{:else if box.id === 'ladder'}
		<Tile {...shared}><Ladder /></Tile>
	{:else if box.id === 'map'}
		<Tile {...shared} tone="ink"><SkillMap /></Tile>
	{:else if box.id === 'slip'}
		<Tile {...shared}>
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
	{:else if box.id === 'strengths'}
		<Tile {...shared}>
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
	class={['site', { reading: story }]}
	style:--turn="{feel.turn}ms"
	onpointerover={(event) =>
		(resting =
			event.pointerType === 'mouse' &&
			event.target instanceof Element &&
			!!event.target.closest('.tile'))}
	onpointerleave={() => (resting = false)}
	{@attach timing}
>
	{#if story}
		{#key story.id}
			<Story {story} {link} tilt={feel.tilt} flying={flying === story.id} bind:page>
				{#snippet stage()}
					{#if story.kata}
						<Tile
							area="stage"
							id={story.tile}
							tone={TONES[story.tile]}
							label={kataComponent(story.id) ? undefined : `Kata ${story.kata.number}`}
							stage
						>
							{@render show(story.kata, true, false)}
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
			{#snippet name()}
				<!-- On the wall the name is the page's one h1; each section's title is an h2. -->
				<h1>
					<Name
						text="Nick Richardson"
						href={link('home')}
						label="Nick Richardson, home"
						as="name"
					/>
				</h1>
			{/snippet}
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

	.site .big {
		max-width: none;
		font-size: var(--head);
		letter-spacing: -0.035em;
		line-height: 1.1;
		white-space: nowrap;
	}
	.big:focus {
		outline: none;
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
		font-size: min(142cqh, 150cqw / var(--digits), 48rem);
		letter-spacing: -0.04em;
		line-height: 0.64;
	}
	.poster p {
		display: none;
	}
	@container (min-width: 17rem) and (min-height: 7.5rem) {
		.poster .number {
			font-size: min(142cqh, 76cqw / var(--digits), 48rem);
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
			font-size: min(80cqh, 150cqw / var(--digits), 48rem);
		}
		.poster p {
			display: block;
			width: auto;
			margin: 0;
		}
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
		font-size: min(68cqw, 52cqh);
		line-height: 0.75;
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
	/* Alone on its page, the number takes the whole tile. */
	.poster:not(:has(p)) .number {
		font-size: min(142cqh, 150cqw / var(--digits));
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
			--above: 1.25rem;
			--name: min(clamp(4.5rem, 12.5vh, 9rem), (100vw - 10rem) / 7.2);
			--head: clamp(1.5rem, 3.8vh, 2.5rem);
		}
		.site :global(h2) {
			font-size: clamp(1.25rem, 2.9vh, 1.75rem);
		}
		.intro {
			width: 21.5rem;
		}
		.intro p {
			max-width: 18.75rem;
			margin-top: var(--gap);
			color: var(--dim);
			font-size: 1.125rem;
			line-height: 1.45;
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
