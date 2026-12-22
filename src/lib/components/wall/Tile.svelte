<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	import type { Tone } from './content';

	interface Props {
		/** Its area in a page's grid. */
		area: string;
		/** What this tile is across pages. A tile and the page it opens share one. */
		id?: string;
		tone?: Tone;
		href?: string;
		label?: string;
		detail?: string;
		/** Set when something inside can be pressed: the link then sits behind the controls. */
		busy?: boolean;
		tilt?: number;
		stage?: boolean;
		children: Snippet;
	}

	let {
		area,
		id = area,
		tone = 'quiet',
		href,
		label,
		detail = href ? '→' : undefined,
		busy = false,
		tilt = 0,
		stage = false,
		children
	}: Props = $props();

	const group = $derived(stage ? 'tile stage' : 'tile');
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
	class={['tile', tone, { busy, label }]}
	data-turn={id}
	data-stage={stage || undefined}
	style:grid-area={area}
	style:transform
	style:view-transition-class={group}
>
	<div class="face">{@render children()}</div>
	{#if href}
		<a class="foot" {href} rel={outside} draggable="false" onpointerdown={lean}>
			<span>{label}</span>
			<span>{detail}</span>
		</a>
	{:else if label}
		<div class="foot"><span>{label}</span><span>{detail}</span></div>
	{/if}
</div>

<style>
	.tile {
		position: relative;
		height: 100%;
		overflow: hidden;
		background: var(--face);
		color: var(--paper);
		transition: transform 260ms cubic-bezier(0.1, 0.9, 0.2, 1);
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

	.face {
		position: relative;
		height: 100%;
		padding: var(--pad);
		container-type: size;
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
	.busy .face :global(:is(button, input, textarea, select, summary, a, label, [tabindex])) {
		position: relative;
		z-index: 1;
	}
	.quiet .foot,
	.ink .foot,
	.empty .foot {
		color: var(--dim);
	}
</style>
