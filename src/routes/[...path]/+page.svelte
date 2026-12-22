<script lang="ts">
	import { dev } from '$app/env';
	import { goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	import { FEEL, SECTIONS, KATA_TONES, type Section } from '#lib/components/wall/content.js';
	import Name from '#lib/components/wall/Name.svelte';
	import Panorama from '#lib/components/wall/Panorama.svelte';
	import Reader from '#lib/components/wall/Reader.svelte';
	import { findStory, pathTo, readPath } from '#lib/components/wall/stories.js';
	import Story from '#lib/components/wall/Story.svelte';
	import Thread from '#lib/components/wall/Thread.svelte';
	import Tile from '#lib/components/wall/Tile.svelte';
	import Tuner from '#lib/components/wall/Tuner.svelte';
	import { arrive } from '#lib/components/wall/turnstile.js';
	import Wall from '#lib/components/wall/Wall.svelte';
	import { boil, grain } from '#lib/grain.js';
	import { kataComponent } from '#lib/katas/index.js';
	import { count } from '#lib/katas/stepper/state.svelte.js';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let feel = $state({ ...FEEL });
	let scroller = $state<HTMLElement>();
	let wall = $state<ReturnType<typeof Wall>>();
	let reader = $state<ReturnType<typeof Reader>>();
	let origin = $state.raw<HTMLElement>();
	let returnTo = $state<string>();
	let paused = $state(false);
	let hidden = $state(false);
	let hovering = $state(false);
	let beat = $state(0);
	const story = $derived(findStory(data.id));
	const pageTitle = $derived.by(() => {
		const name = story?.title ?? SECTIONS.find((section) => section.id === data.id)?.title;
		return data.id === 'home' ? 'Nick Richardson' : `${name} | Nick Richardson`;
	});

	const link = (to: string): string => resolve('/[...path]', { path: pathTo(to) });

	const navigate = (id: string, replace = false) => {
		void goto(link(id), { replace, reset: false });
	};

	const sectionId = $derived(returnTo ?? story?.parent ?? data.id);
	const suspended = $derived(paused || hidden || !!story);
	const stop = $derived(suspended || hovering || prefersReducedMotion.current);

	// One shared pulse for the entire panorama, including the inert slices at the bend.
	const play = () => {
		if (stop) return;
		const timer = setInterval(() => beat++, feel.hold);
		return () => clearInterval(timer);
	};

	onMount(() => {
		const start = wall?.place(wall.sectionAt(sectionId));
		if (story || prefersReducedMotion.current) return;
		void Promise.resolve(start).then(() => scroller && arrive(scroller));
	});

	const close = () => {
		if (!story) return;
		if (returnTo) history.back();
		else navigate(story.parent, true);
	};

	onNavigate(async (navigation) => {
		if (navigation.to?.route.id !== navigation.from?.route.id) return;
		const to = readPath(navigation.to?.params?.path)?.id ?? 'home';
		const opening = findStory(to);
		if (opening) {
			if (!story) {
				returnTo = data.id;
				origin =
					scroller?.querySelector<HTMLElement>(
						`.flat #${data.id} a.foot[href="${link(opening.id)}"]`
					) ??
					scroller?.querySelector<HTMLElement>(`.flat [data-turn="${opening.tile}"] .foot`) ??
					undefined;
			}
			return;
		}
		if (story) {
			await reader?.collapse();
			const focus = returnTo === to ? origin : undefined;
			origin = undefined;
			returnTo = undefined;
			void navigation.complete.then(() => {
				if (wall?.currentId() !== to) wall?.travel(to);
				(focus ?? document.getElementById(`title-${to}`))?.focus({ preventScroll: true });
			});
			return;
		}
		if (navigation.type === 'goto' && wall?.currentId() === to) return;
		void navigation.complete.then(() => {
			wall?.travel(to);
			document.getElementById(`title-${to}`)?.focus({ preventScroll: true });
		});
	});
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta
		name="description"
		content={story?.summary ??
			'Nick Richardson, design engineer at PMI. Design systems, Svelte experiments and notes on working with AI.'}
	/>
</svelte:head>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />

{#snippet heading(section: Section, live: boolean)}
	<svelte:element
		this={!live ? 'div' : section.id === 'home' ? 'h1' : 'h2'}
		class="big"
		id={live ? `title-${section.id}` : undefined}
		tabindex={live ? -1 : undefined}
	>
		{section.title}
	</svelte:element>
{/snippet}

<main
	class="site"
	style:--turn="{feel.turn}ms"
	{@attach play}
	onpointerover={(event) =>
		(hovering =
			event.pointerType === 'mouse' &&
			event.target instanceof Element &&
			!!event.target.closest('.tile'))}
	onpointerleave={() => (hovering = false)}
>
	<Wall
		route={sectionId}
		reading={!!story}
		{navigate}
		curl={feel.curl}
		{heading}
		bind:scroller
		bind:this={wall}
	>
		{#snippet body(section, live)}
			<Panorama
				{section}
				{live}
				{link}
				beat={prefersReducedMotion.current ? 0 : beat}
				paused={suspended}
				tilt={feel.tilt}
			/>
		{/snippet}
		{#snippet name()}
			<Name text="Nick Richardson" href={link('home')} label="Nick Richardson, home" />
			{#if !prefersReducedMotion.current}
				<button
					class="pause"
					aria-label={paused ? 'Play live tiles' : 'Pause live tiles'}
					title={paused ? 'Play live tiles' : 'Pause live tiles'}
					onclick={() => (paused = !paused)}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" fill="currentColor">
						<path d={paused ? 'M6 3v18l14-9Z' : 'M6 4h4v16H6zm8 0h4v16h-4z'} />
					</svg>
				</button>
			{/if}
		{/snippet}
	</Wall>
	{#if story}
		<Reader {story} {origin} {close} duration={feel.open} bind:this={reader}>
			<div class="reading">
				{#if story.parent === 'ai' || story.parent === 'about'}
					<Thread {story} />
				{:else}
					<Story {story} {link} tilt={feel.tilt}>
						{#snippet stage()}
							{#if story.kata}
								<Tile
									area="stage"
									id={story.tile}
									tone={KATA_TONES[story.kata.number]}
									label={kataComponent(story.id) ? undefined : `Kata ${story.kata.number}`}
									stage
								>
									{const Live = $derived(kataComponent(story.id))}
									{#if Live}
										<Live live {paused} />
									{:else}
										<div class="poster" style:--digits={String(story.kata.number).length}>
											<span class="number" aria-hidden="true">{story.kata.number}</span>
										</div>
									{/if}
								</Tile>
							{/if}
						{/snippet}
					</Story>
				{/if}
			</div>
		</Reader>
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
		--gutter: clamp(0.5rem, 0.85vw, 1.125rem);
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
	.reading {
		container-type: inline-size;
	}
	.pause {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		margin-left: auto;
		margin-right: 1rem;
		color: var(--mute);
		cursor: pointer;
	}
	.pause:is(:focus-visible, :hover) {
		color: var(--ember);
	}
	@media (max-width: 48rem) {
		.pause {
			margin-right: 0.375rem;
		}
	}
	/* The grain from the Figma frames. Its own layer, so it stays on top of everything mid-transition. */
	.grain {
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

	.site {
		--above: clamp(1.25rem, 3.6vh, 3.75rem);
		--name: min(clamp(4rem, 11.75vh, 10rem), (90vw - 16.5rem) / 7.2);
		--head: clamp(1.625rem, 4vh, 3rem);
	}
	@media (max-width: 48rem) {
		.site {
			--name: min(4.75rem, (90vw - 9.125rem) / 7.2);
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
	@media (min-aspect-ratio: 10/11) {
		.site {
			--pad: clamp(0.875rem, 2.1vh, 1.25rem);
		}
	}
</style>
