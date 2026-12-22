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
		KATAS,
		RECORD,
		SECTIONS,
		STRENGTHS,
		TOTAL,
		type Kata
	} from '#lib/components/wall/content.js';
	import type { Box, Stretch } from '#lib/components/wall/layout.js';
	import Mark from '#lib/components/wall/Mark.svelte';
	import Name from '#lib/components/wall/Name.svelte';
	import Plan from '#lib/components/wall/Plan.svelte';
	import { findStory, pathTo, PROJECTS, readPath, STORIES } from '#lib/components/wall/stories.js';
	import Story from '#lib/components/wall/Story.svelte';
	import Tile from '#lib/components/wall/Tile.svelte';
	import Tuner from '#lib/components/wall/Tuner.svelte';
	import { arrive, forgetSpots, tileSpots, turnstile } from '#lib/components/wall/turnstile.js';
	import Wall from '#lib/components/wall/Wall.svelte';
	import { boil, grain } from '#lib/grain.js';
	import { kataComponent } from '#lib/katas/index.js';
	import { count } from '#lib/katas/stepper/state.svelte.js';
	import datapoint from '#lib/work/images/datapoint-after.webp';
	import pin from '#lib/work/images/datapoint-pin.webp';
	import turning from '#lib/work/images/dp-tile-turning.webp';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const INTRO = 'I design interfaces and ship them in code.';
	/** One tile moves at a time: null is a beat where everything rests. */
	const BEATS = [null, 'work', null, 'about'] as const;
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
	<meta name="description" content={story?.summary ?? `Design engineer. ${INTRO}`} />
</svelte:head>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />
<svelte:window {onkeydown} />

{#snippet heading({ section }: Stretch, live: boolean, tall: boolean)}
	{const intro = $derived(section.lead && !tall)}
	<div class={['title', { intro, first: section.lead }]}>
		<svelte:element
			this={!live ? 'div' : section.lead ? 'h1' : 'h2'}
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
			<p>customers waiting to start.</p>
		</Tile>
	{:else if box.id === 'pin'}
		<Tile {...shared} tone="next"><img class="pin" src={pin} alt="" /></Tile>
	{:else if box.id === 'turning'}
		<Tile
			{...shared}
			tone="paper"
			href="{link('datapoint')}#intersections"
			label="Intersections"
			tilt={feel.tilt}
		>
			<img class="turning" src={turning} alt="" />
		</Tile>
	{:else if box.id === 'palette'}
		<Tile
			{...shared}
			tone="paper"
			href="{link('zentra')}#a-calm-brand"
			label="Zentra’s palette"
			tilt={feel.tilt}
		>
			<!-- The brand book's colours, in its leaf shape. -->
			<ul class="palette" role="list">
				{#each ['#466810', '#45483d', '#c6f08a', '#386662', '#bcece6', '#e5e8d7'] as colour (colour)}
					<li style:background={colour}></li>
				{/each}
			</ul>
		</Tile>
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
		<!-- The proof, not a door: a kata you can use right here. It opens nothing, so it has no arrow. -->
		{const Stepper = $derived(kataComponent('stepper'))}
		<Tile {...shared} tone="paper" busy label="Kata 09 · Stepper" detail="↑ ↓">
			<div class="hero">
				<div class="fill">
					{#if Stepper}<Stepper {live} />{/if}
				</div>
			</div>
		</Tile>
	{:else if box.id === 'work'}
		<Tile
			{...shared}
			tone="ink"
			href={link('work')}
			label="Case studies"
			turned={turned === 'work'}
			tilt={feel.tilt}
		>
			<div class="sheet">
				<p class="tag">01 · DataPoint</p>
				<div class="drawing"><Plan /></div>
			</div>
			{#snippet back()}
				<div class="sheet">
					<p class="tag">02 · Zentra</p>
					<div class="drawing mark"><Mark /></div>
				</div>
			{/snippet}
		</Tile>
	{:else if box.id === 'katas'}
		<Tile {...shared} href={link('katas')} label="Katas · {DONE} of {TOTAL}" tilt={feel.tilt}>
			<!-- One cell per kata: the count is something you can see, not a number to read. -->
			<ol class="tally" aria-hidden="true">
				{#each { length: TOTAL } as _, i (i)}<li class={{ done: i < DONE }}></li>{/each}
			</ol>
		</Tile>
	{:else if box.id === 'say'}
		<Tile {...shared} tone="bare"><p class="say">{INTRO}</p></Tile>
	{:else if box.id === 'togo'}
		<Tile {...shared} tone="empty">
			<h2>{TOTAL - KATAS.length} to go</h2>
			<p>Each one is a small piece of interface, built in Svelte in about half an hour.</p>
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
	.turning {
		position: absolute;
		inset: 7% 8% 30%;
		width: 84%;
		height: 63%;
		object-fit: contain;
	}
	.palette {
		position: absolute;
		inset: var(--pad) var(--pad) 3.25rem;
		display: grid;
		/* Sized by whichever runs out first, so two rows always clear the label. */
		grid-template-columns: repeat(3, min(25cqw, 26cqh));
		align-content: start;
		gap: 4cqmin;
		padding: 0;
	}
	.palette li {
		aspect-ratio: 1;
		border-radius: 0 50% 0 50%;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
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

	.say {
		display: flex;
		height: 100%;
		align-items: flex-end;
		color: var(--paper);
		font-size: clamp(1.5rem, 3.6vh, 2.25rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.05;
		text-wrap: balance;
	}
	.tally {
		display: grid;
		margin-top: calc(var(--pad) + 0.75rem);
		grid-template-columns: repeat(20, 1fr);
		gap: 3px;
		max-width: 100%;
		padding: 0;
		list-style: none;
	}
	.tally li {
		aspect-ratio: 1;
		border: 1px solid var(--line);
	}
	.tally .done {
		border-color: var(--paper);
		background: var(--paper);
	}
	/* The drawing fills the tile; the tag sits on top of it, like a note on a sheet. */
	.sheet {
		position: relative;
		height: 100%;
	}
	.sheet .tag {
		color: var(--mute);
		font-family: 'Departure Mono', monospace;
		font-size: 0.8125rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.drawing {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
	}
	.drawing :global(svg) {
		width: 100%;
		height: 100%;
	}
	.drawing.mark {
		inset: 12% 0;
		color: var(--paper);
	}
	.sheet .tag {
		position: relative;
		z-index: 1;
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
		/* Who I am is the loudest words on Home, more than the section's own title. */
		.intro p {
			max-width: 20rem;
			margin-top: calc(var(--gap) * 2);
			color: var(--paper);
			font-size: clamp(1.75rem, 4.4vh, 2.75rem);
			font-weight: 700;
			letter-spacing: -0.035em;
			line-height: 1.04;
			text-wrap: balance;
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
