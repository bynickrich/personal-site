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
		/** The label stays put while the second face rolls up. */
		back?: Snippet;
		turned?: boolean;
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
		back,
		turned = false,
		children
	}: Props = $props();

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
		const area = event.currentTarget.parentElement!.getBoundingClientRect();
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

<div
	class={['tile', tone, { busy, label, rotating: !!back }]}
	data-turn={id}
	data-stage={stage || undefined}
	style:grid-area={area}
	style:transform
>
	<div class={['reel', { turned: back && turned }]}>
		<div class="face" aria-hidden={back && turned ? true : undefined}>{@render children()}</div>
		{#if back}
			<div class="face" aria-hidden={!turned}>{@render back()}</div>
		{/if}
	</div>
	{#if href}
		<a
			class="foot"
			{href}
			rel={outside}
			data-sveltekit-reset="false"
			draggable="false"
			onpointerdown={lean}
			onpointerleave={release}
			onpointerup={release}
			onpointercancel={release}
		>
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
		overflow: clip;
		container-type: size;
		--surface: var(--face);
		background: var(--surface);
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
		--surface: var(--ember);
		color: var(--ink);
	}
	.paper {
		--surface: var(--paper);
		color: var(--ink);
	}
	.ink {
		--key: var(--face);
		--surface: var(--ink);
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

	.reel {
		height: 100%;
		transition: transform var(--turn) cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	.turned {
		transform: translateY(-100%);
	}
	@media (prefers-reduced-motion: reduce) {
		.reel,
		.tile {
			transition: none;
		}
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
		font-size: clamp(0.8125rem, 9cqw, 1.0625rem);
		font-weight: 700;
		letter-spacing: -0.025em;
		line-height: 1.25rem;
		text-decoration: none;
		user-select: none;
	}
	/* Keep the label legible while a preview moves underneath it. */
	.rotating:not(.photo) .foot::before {
		content: '';
		position: absolute;
		inset: -0.35rem calc(-1 * var(--pad)) calc(-1 * var(--pad));
		background: var(--surface);
	}
	.rotating .foot span {
		position: relative;
	}
	/* The whole tile is the link, not just its label. */
	a.foot::after {
		content: '';
		position: absolute;
		inset: -100rem;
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
	@container (max-width: 11.75rem) or (max-height: 10rem) {
		.face,
		.foot {
			--pad: 0.75rem;
		}
		.label .face {
			padding-bottom: 2.25rem;
		}
		.foot {
			font-size: 0.8125rem;
		}
		.photo .foot {
			padding-block: 0.5rem;
		}
	}
	@container (max-width: 9rem) {
		.foot span + span {
			display: none;
		}
		.foot {
			white-space: nowrap;
		}
	}
</style>
