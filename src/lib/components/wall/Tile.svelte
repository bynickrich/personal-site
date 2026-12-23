<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	import type { Tone } from './content';
	import type { Box } from './layout';

	interface Props {
		/** Where it sits on the wall. */
		box?: Box;
		/** Or its area in a page's grid. */
		area?: string;
		/** What this tile is across pages. A tile and the page it opens share one. */
		id?: string;
		tone?: Tone;
		href?: string;
		label?: string;
		detail?: string;
		/** Set when something inside can be pressed: the link then sits behind the controls. */
		busy?: boolean;
		/** Shows the back face. Only used by tiles that have one. */
		turned?: boolean;
		tilt?: number;
		/** False for the copies drawn inside the bend. */
		live?: boolean;
		named?: boolean;
		stage?: boolean;
		/** Lets the label fly off to become the next page's heading. */
		flying?: boolean;
		children: Snippet;
		back?: Snippet;
	}

	let {
		box,
		area,
		id = box?.id ?? area,
		tone = 'quiet',
		href,
		label,
		detail = href ? '→' : undefined,
		busy = false,
		turned = false,
		tilt = 0,
		live = true,
		named = false,
		stage = false,
		flying = false,
		children,
		back
	}: Props = $props();

	const group = $derived(stage ? 'tile stage' : 'tile');
	// On the wall, only tiles you can press get a face. Reading is printed straight on the wall.
	const info = $derived(!!box && !href && !busy);
	const outside = $derived(href?.startsWith('http') ? 'noreferrer' : undefined);

	let press = $state.raw<{ x: number; y: number }>();

	// Metro's press: the tile leans toward the finger instead of just changing colour.
	const transform = $derived(
		press && !prefersReducedMotion.current
			? `perspective(900px) rotateX(${-press.y * tilt}deg) rotateY(${press.x * tilt}deg) scale(0.98)`
			: undefined
	);

	let waiting: ReturnType<typeof setTimeout> | undefined;
	const lean = (event: PointerEvent & { currentTarget: HTMLElement }): void => {
		if (event.button !== 0) return;
		const area = event.currentTarget.getBoundingClientRect();
		const next = {
			x: ((event.clientX - area.left) / area.width) * 2 - 1,
			y: ((event.clientY - area.top) / area.height) * 2 - 1
		};
		// A finger may be starting a scroll. Wait to see, so tiles don't twitch as the wall moves.
		if (event.pointerType === 'mouse') press = next;
		else waiting = setTimeout(() => (press = next), 80);
	};
	const release = (): void => {
		clearTimeout(waiting);
		press = undefined;
	};
</script>

<svelte:window onpointerup={release} onpointercancel={release} />

<div
	class={['tile', tone, { busy, info, label, placed: area }]}
	data-piece={box?.id ?? id}
	data-turn={area && id}
	data-stage={(area && stage) || undefined}
	style:left={box && `${box.x}px`}
	style:top={box && `${box.y}px`}
	style:width={box && `${box.w}px`}
	style:height={box && `${box.h}px`}
	style:grid-area={area}
	style:transform
	style:view-transition-name={named ? `tile-${id}` : undefined}
	style:view-transition-class={group}
>
	<div class={['strip', back && 'two', turned && 'turned']}>
		<div class="face" aria-hidden={turned}>{@render children()}</div>
		{#if back}<div class="face" aria-hidden={!turned}>{@render back()}</div>{/if}
	</div>
	{#if href}
		<a
			class="foot"
			{href}
			rel={outside}
			draggable="false"
			data-sveltekit-reset={box && !href.includes('#') ? 'false' : undefined}
			onpointerdown={live ? lean : undefined}
		>
			<span style:view-transition-name={live && flying ? 'title' : undefined}>{label}</span>
		</a>
		<span class="key" aria-hidden="true">{detail}</span>
	{:else if label}
		<div class="foot"><span>{label}</span><span>{detail}</span></div>
	{/if}
</div>

<style>
	.tile {
		position: absolute;
		overflow: hidden;
		background: var(--face);
		color: var(--paper);
		transition: transform 260ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	.placed {
		position: relative;
		height: 100%;
	}
	.tile:active {
		transition-duration: 90ms;
	}
	.tile:has(> a:focus-visible) {
		outline: 3px solid var(--paper);
		outline-offset: 3px;
	}
	.next {
		background: var(--ember);
		color: var(--ink);
	}
	.paper {
		background: var(--paper);
		color: var(--ink);
	}
	.ink {
		--key: var(--face);
		background: var(--ink);
	}
	.empty {
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--face);
	}

	/* Reading sits straight on the wall, so the things you can play with stand out. */
	.bare {
		background: transparent;
	}
	.photo .foot {
		inset: auto auto 0 0;
		gap: 1rem;
		padding: 0.75rem var(--pad);
		background: var(--ember);
		color: var(--ink);
	}

	.strip {
		height: 100%;
	}
	.two {
		height: 200%;
		transition: transform var(--turn) cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	.turned {
		transform: translateY(-50%);
	}
	.face {
		position: relative;
		height: 100%;
		padding: var(--pad);
		container-type: size;
	}
	.two .face {
		height: 50%;
	}
	.label .face {
		padding-bottom: calc(var(--pad) + 2rem);
	}

	.foot {
		position: absolute;
		inset: auto var(--pad) var(--pad);
		display: flex;
		justify-content: space-between;
		color: inherit;
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: -0.01em;
		line-height: 1.25rem;
		text-decoration: none;
		user-select: none;
	}
	/* The whole tile is the link, not just its label. */
	a.foot::after {
		content: '';
		position: absolute;
		inset: -100rem calc(var(--pad) * -1) calc(var(--pad) * -1);
	}
	a.foot:focus-visible {
		outline: none;
	}
	.busy .strip :global(:is(button, input, textarea, select, summary, a, label, [tabindex])) {
		position: relative;
		z-index: 1;
	}
	.quiet .foot,
	.ink .foot,
	.empty .foot {
		color: var(--dim);
	}

	/* Info: no face, just a hairline, so it can't be mistaken for something to press. */
	.info {
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--face);
		color: var(--paper);
	}
	/* Plain words sit straight on the wall, with no frame at all. */
	.info.bare {
		box-shadow: none;
	}
	.info .foot {
		color: var(--dim);
		font-weight: 500;
	}

	/* Links: every one carries the same key in its corner, so you can tell at rest, without hover. */
	.key {
		position: absolute;
		z-index: 2;
		top: 0;
		right: 0;
		display: grid;
		width: 2.25rem;
		height: 2.25rem;
		place-items: center;
		/* Quiet at rest: the filled face already says "open me". Ember is saved for the press. */
		color: currentColor;
		font-size: 1.125rem;
		font-weight: 700;
		opacity: 0.7;
		pointer-events: none;
		transition: transform 260ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	@media (hover: hover) {
		.tile:has(> a:hover) .key {
			background: var(--ember);
			color: var(--ink);
			opacity: 1;
		}
		.next:has(> a:hover) .key {
			background: var(--ink);
			color: var(--paper);
		}
	}
	.tile:has(> a:active) .key {
		transform: translate(3px, -3px);
	}
</style>
