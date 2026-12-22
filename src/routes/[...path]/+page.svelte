<script lang="ts">
	import { dev } from '$app/env';
	import { goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	import { FEEL, SECTIONS, type Section } from '#lib/components/wall/content.js';
	import Name from '#lib/components/wall/Name.svelte';
	import Panorama from '#lib/components/wall/Panorama.svelte';
	import { findStory, pathTo, readPath, STORIES } from '#lib/components/wall/stories.js';
	import Story from '#lib/components/wall/Story.svelte';
	import Tile from '#lib/components/wall/Tile.svelte';
	import Tuner from '#lib/components/wall/Tuner.svelte';
	import { arrive, forgetSpots, tileSpots, turnstile } from '#lib/components/wall/turnstile.js';
	import Wall from '#lib/components/wall/Wall.svelte';
	import { boil, grain } from '#lib/grain.js';
	import { kataComponent } from '#lib/katas/index.js';
	import { count } from '#lib/katas/stepper/state.svelte.js';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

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
	/** The page you scroll down, when there is one. */
	let page = $state<HTMLElement>();
	/** The story whose name flies between its tile and its page. */
	let flying = $state<string>();
	/** The section whose name stays put through a change. */
	let mark = $state<string>();
	const story = $derived(findStory(data.id));
	const pageTitle = $derived.by(() => {
		const name = story?.title ?? SECTIONS.find((section) => section.id === data.id)?.title;
		return data.id === 'home' ? 'Nick Richardson' : `${name} | Nick Richardson`;
	});

	const link = (to: string): string => resolve('/[...path]', { path: pathTo(to) });

	const navigate = (id: string, replace = false) => {
		void goto(link(id), { replace, reset: false });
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
			if (navigation.type === 'goto' && wall?.currentId() === to) return;
			void navigation.complete.then(() => {
				wall?.travel(to);
				document.getElementById(`title-${to}`)?.focus({ preventScroll: true });
			});
			return;
		}
		const swap = async (): Promise<void> => {
			await tick();
			if (wall && leaving) {
				await wall.place(wall.sectionAt(to));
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
			flying = undefined;
			mark = undefined;
			if (page) forgetSpots(page);
			if (scroller) forgetSpots(scroller);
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
		root.style.setProperty('--open', `${feel.open}ms`);
		return () => root.style.removeProperty('--open');
	};
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta
		name="description"
		content={story?.summary ??
			'Nick Richardson, design engineer at PMI. Design systems, Svelte experiments and notes on working with AI.'}
	/>
</svelte:head>

<svelte:window {onkeydown} />

{#snippet heading(section: Section, live: boolean)}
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

<main class={['site', { reading: story }]} style:--turn="{feel.turn}ms" {@attach timing}>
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
							{const Live = $derived(kataComponent(story.id))}
							{#if Live}
								<Live live />
							{:else}
								<div class="poster" style:--digits={String(story.kata.number).length}>
									<span class="number" aria-hidden="true">{story.kata.number}</span>
								</div>
							{/if}
						</Tile>
					{/if}
				{/snippet}
			</Story>
		{/key}
	{:else}
		<Wall route={data.id} {navigate} curl={feel.curl} {heading} bind:scroller bind:this={wall}>
			{#snippet body(section, live)}
				<Panorama {section} {live} {link} {flying} />
			{/snippet}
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

	.reading :global(:is(h2, .huge)),
	.big {
		font-weight: 700;
		text-wrap: balance;
	}
	.site:not(.reading) {
		--above: clamp(1.25rem, 3.6vh, 3.75rem);
		--name: min(clamp(4rem, 11.75vh, 10rem), (90vw - 13rem) / 7.2);
		--head: clamp(1.625rem, 4vh, 3rem);
	}
	@media (max-width: 48rem) {
		.site:not(.reading) {
			--name: min(4.75rem, (90vw - 6.375rem) / 7.2);
			--head: clamp(1.375rem, 5vw, 2rem);
			--above: 1.25rem;
		}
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
	.reading :global(h2) {
		width: fit-content;
		max-width: 11em;
		font-size: 1.375rem;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}
	.reading :global(p) {
		max-width: 27rem;
	}
	.reading :global(:is(h2, p) + p) {
		margin-top: 0.625rem;
	}
	.reading :global(.quiet p),
	.reading :global(.empty p) {
		color: var(--dim);
	}

	.big {
		display: flex;
		gap: 0.62em;
		align-items: center;
		font-size: var(--head);
		font-weight: 530;
		letter-spacing: -0.038em;
		line-height: 1.2;
		white-space: nowrap;
	}
	.big::before {
		content: '';
		width: 0.76em;
		aspect-ratio: 1;
		background: var(--ember);
		mask: url('../../lib/assets/mark.svg') center / contain no-repeat;
	}
	.big::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--line);
	}
	.big:focus {
		outline: none;
	}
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
	.reading :global(.huge) {
		max-width: 7em;
		font-size: min(19cqw, 24cqh);
		letter-spacing: -0.045em;
		line-height: 0.93;
	}
	.reading :global(.lead) {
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
		.reading :global(.huge:has(+ .lead)) {
			max-width: none;
			font-size: 1.375rem;
			letter-spacing: -0.02em;
			line-height: 1.15;
		}
		.reading :global(.huge + .lead) {
			position: static;
			color: inherit;
			font-size: 1rem;
			font-weight: 400;
		}
	}
	.reading :global(pre) {
		overflow: auto;
		max-height: 100%;
		color: var(--dim);
		font-family: 'Departure Mono', monospace;
		font-size: 0.6875rem;
		line-height: 1.55;
		tab-size: 2;
		white-space: pre-wrap;
	}

	@media (min-aspect-ratio: 10/11) {
		.site {
			--pad: clamp(0.875rem, 2.1vh, 1.25rem);
			--above: 1.25rem;
			--name: min(clamp(4.5rem, 12.5vh, 9rem), (100vw - 10rem) / 7.2);
			--head: clamp(1.5rem, 3.8vh, 2.5rem);
		}
		.reading :global(h2) {
			font-size: clamp(1.25rem, 2.9vh, 1.75rem);
		}
		.reading :global(pre) {
			font-size: clamp(0.6875rem, 1.5vh, 1rem);
		}
		.reading :global(.lead) {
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
