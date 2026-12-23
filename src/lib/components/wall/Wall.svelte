<script lang="ts">
	import { tick, untrack, type Snippet } from 'svelte';
	import { expoOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';

	import type { Section } from './content';
	import { plan, type Box, type Stretch } from './layout';

	interface Props {
		sections: Section[];
		destination: string;
		curl: boolean;
		scroller?: HTMLElement;
		/** How far down each section that scrolls has gone. Kept outside, so it survives a page. */
		drops: Record<string, number>;
		/** Names the tiles on screen, so a view transition can move each one. */
		naming: boolean;
		tile: Snippet<[box: Box, live: boolean, named: boolean]>;
		heading: Snippet<[stretch: Stretch, live: boolean, tall: boolean]>;
		/** Sits above every section and holds still as the wall moves. */
		name: Snippet;
	}

	let {
		sections,
		destination,
		curl,
		scroller = $bindable(),
		drops = $bindable(),
		naming,
		tile,
		heading,
		name
	}: Props = $props();

	/** Room around a scrolling section, so focus outlines aren't cut off. */
	const EDGE = 8;

	/** The built page can't know the screen, so it stays hidden until it has been measured. */
	let measured = $state(false);
	let width = $state(1440);
	let height = $state(900);
	let scroll = $state(0);
	/**
	 * Fingers get the browser's own scrolling: the wall is real content that moves with you, momentum and
	 * bounce included. The bend needs the wall moved by script, which trails a fast screen, so touch goes
	 * without it. Nothing snaps either: iOS brakes hard in any scroller that does.
	 */
	const touch = new MediaQuery('(pointer: coarse)', false);
	const native = $derived(touch.current);

	// The wall is a strip of paper: at the right edge it rounds a bend and runs toward you.
	const small = $derived(height > width * 1.1);
	const shape = $derived(
		small ? { slice: 9, bend: 5, floor: 3, lift: 8 } : { slice: 14, bend: 8, floor: 6, lift: 34 }
	);
	const slices = $derived.by(() => {
		let x = 0;
		let z = 0;
		return Array.from({ length: shape.bend + shape.floor }, (_, index) => {
			const angle = Math.min(1, (index + 0.5) / shape.bend) * 86;
			const slice = {
				offset: index * shape.slice,
				x,
				z,
				angle,
				blur: Math.max(0, index - 4) * 0.35
			};
			x += shape.slice * Math.cos((angle * Math.PI) / 180);
			z += shape.slice * Math.sin((angle * Math.PI) / 180);
			return slice;
		});
	});
	const depth = $derived(Math.ceil(slices[slices.length - 1].x) + shape.lift);

	const layout = $derived(plan(sections, width, height, depth));
	const overflow = $derived(Math.max(0, layout.width - width));
	const at = $derived(Math.max(0, Math.min(scroll, overflow)));
	const curled = $derived(
		measured && !native && curl && overflow > 1 && !prefersReducedMotion.current
	);
	const crosses = (box: { x: number; w: number }, from: number, to: number): boolean =>
		box.x < to && box.x + box.w > from;
	const row = $derived(layout.cell.h + layout.gap);
	const deep = $derived(
		new Set(layout.stretches.filter(({ below }) => below).map(({ section }) => section.id))
	);
	/** Where a tile is once its section has scrolled down. */
	const lowered = (box: Box): Box =>
		deep.has(box.section) ? { ...box, y: box.y - (drops[box.section] ?? 0) } : box;
	const inView = (box: Box): boolean => {
		const { y, h } = lowered(box);
		return y + h > layout.top && y < layout.height;
	};
	/**
	 * Where a section can rest: any row that doesn't cut a tile in half, plus the bottom, so the
	 * last row is always reachable even when a tall tile above it has to be cut.
	 */
	const rests = ({ section, below }: Stretch): number[] =>
		Array.from({ length: below + 1 }, (_, step) => step * row).filter(
			(down, step) =>
				step === below ||
				layout.tiles.every((box) => {
					const from = box.y - layout.top;
					return box.section !== section.id || from >= down - 1 || from + box.h <= down;
				})
		);
	const shaftOf = (id: string): HTMLElement | null =>
		scroller?.querySelector<HTMLElement>(`[data-shaft="${id}"]`) ?? null;
	/** A section's title stays with you until its section ends. */
	const stick = ({ section, x, w }: Stretch): number =>
		section.lead && !layout.tall
			? 0
			: Math.max(0, Math.min(at + layout.left - x, w - (layout.tall ? layout.cell.w * 2 : 420)));
	const glide = (left: number, smooth = true): void =>
		scroller?.scrollTo({
			left,
			behavior: smooth && !prefersReducedMotion.current ? 'smooth' : 'instant'
		});

	// The index and vertical arrows follow the section that fills most of the flat part.
	const here = $derived.by(() => {
		// Several whole sections can fit on an ultrawide screen. Prefer the chosen one at rest.
		const chosen = layout.stretches.find(({ section }) => section.id === destination);
		if (chosen && Math.abs(Math.min(overflow, chosen.x - layout.left) - at) < 1) return chosen;
		if (at < 1) return layout.stretches[0];
		if (at > overflow - 1) return layout.stretches[layout.stretches.length - 1];
		const seen = ({ x, w }: Stretch): number =>
			Math.min(x + w, at + width - depth) - Math.max(x, at);
		return layout.stretches.reduce((best, stretch) =>
			seen(stretch) > seen(best) ? stretch : best
		);
	});
	export const currentSection = (): string => here.section.id;

	/** How far along the wall you are. */
	export const position = (): number => at;
	/** Jump without animating. Safe inside a view transition, where scroll events are paused. */
	export const place = async (left: number): Promise<void> => {
		await tick();
		glide(left, false);
		scroll = scroller?.scrollLeft ?? 0;
		await tick();
	};
	export const sectionAt = (id: string): number => {
		const stretch = layout.stretches.find(({ section }) => section.id === id);
		return stretch ? Math.max(0, stretch.x - layout.left) : 0;
	};
	/** The nearest position to `from` that has this tile fully on the flat part of the wall. */
	export const showing = (id: string, from: number): number => {
		const box = layout.tiles.find((candidate) => candidate.id === id);
		if (!box) return from;
		const last = box.x + box.w - (width - depth);
		return Math.max(0, Math.min(Math.max(from, last), box.x - layout.left));
	};
	/** Scrolls a tile's own section down, only as far as it needs to show it. */
	export const lower = (id: string): void => {
		const box = layout.tiles.find((candidate) => candidate.id === id);
		const shaft = box && shaftOf(box.section);
		if (!shaft) return;
		const from = drops[box.section] ?? 0;
		const first = box.y - layout.top;
		const last = first + box.h + layout.gap - row * (layout.tall ? 4 : 3);
		const stretch = layout.stretches.find(({ section }) => section.id === box.section);
		const fits = stretch ? rests(stretch).filter((y) => y >= last - 1 && y <= first + 1) : [];
		fits.sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
		shaft.scrollTop = fits[0] ?? first;
		drops[box.section] = shaft.scrollTop;
	};
	let frame = 0;
	const halt = (): void => cancelAnimationFrame(frame);
	/** Sideways to a section. Further takes longer, but never long. */
	export const travel = (id: string): void => {
		halt();
		const from = at;
		const by = Math.min(sectionAt(id), overflow) - from;
		if (prefersReducedMotion.current || Math.abs(by) < 1) return glide(from + by, false);
		if (native) return glide(from + by);
		const duration = Math.min(720, 320 + 0.22 * Math.abs(by));
		const started = performance.now();
		const move = (now: number): void => {
			const progress = Math.min(1, Math.max(0, now - started) / duration);
			if (scroller) scroller.scrollLeft = from + by * expoOut(progress);
			if (progress < 1) frame = requestAnimationFrame(move);
		};
		frame = requestAnimationFrame(move);
	};

	let target: number | undefined;
	/** One gesture moves one thing: reaching the end of a list never flings the wall sideways. */
	let owner: Element | undefined;
	let turnedAt = 0;
	const listUnder = (event: WheelEvent, view: HTMLElement): Element | undefined => {
		for (let el = event.target; el instanceof Element && el !== view; el = el.parentElement) {
			const { scrollHeight, clientHeight, scrollTop } = el;
			const room = event.deltaY > 0 ? scrollHeight - clientHeight - scrollTop : scrollTop;
			if (room > 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
		}
	};
	const onwheel = (event: WheelEvent & { currentTarget: HTMLElement }): void => {
		halt();
		const { deltaX, deltaY, deltaMode, ctrlKey, currentTarget: view } = event;
		if (ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return;
		if (view.scrollHeight > view.clientHeight + 1) return;
		if (event.timeStamp - turnedAt > 200) owner = listUnder(event, view);
		turnedAt = event.timeStamp;
		if (owner) return;
		event.preventDefault();
		const by = deltaMode === 0 ? deltaY : deltaY * 32;
		// Trackpads send many small steps and feel best 1:1. A wheel's big clicks need smoothing.
		if (Math.abs(by) < 60) {
			target = undefined;
			view.scrollLeft += by;
			return;
		}
		target = Math.max(0, Math.min((target ?? view.scrollLeft) + by * 1.5, overflow));
		glide(target);
	};

	const onkeydown = (event: KeyboardEvent): void => {
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
		if (event.target instanceof Element && event.target.closest('input, textarea, [role]')) return;
		const page = (width - depth) * 0.7;
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			const shaft = here?.below ? shaftOf(here.section.id) : null;
			if (!here || !shaft) return;
			event.preventDefault();
			const y = shaft.scrollTop;
			const stops = rests(here);
			const next =
				event.key === 'ArrowDown'
					? stops.find((stop) => stop > y + 2)
					: stops.findLast((stop) => stop < y - 2);
			return shaft.scrollTo({
				top: next ?? y,
				behavior: prefersReducedMotion.current ? 'instant' : 'smooth'
			});
		}
		if (/^(Arrow|Page|Home|End)/.test(event.key)) halt();
		if (event.key === 'ArrowRight' || event.key === 'PageDown') glide(at + page);
		else if (event.key === 'ArrowLeft' || event.key === 'PageUp') glide(at - page);
		else if (event.key === 'Home') glide(0);
		else if (event.key === 'End') glide(overflow);
		else return;
		event.preventDefault();
	};

	const reveal = (event: FocusEvent): void => {
		if (!scroller || !(event.target instanceof HTMLElement)) return;
		// Keyboard only: a press must never move the wall under the pointer.
		if (!event.target.matches(':focus-visible')) return;
		const tile = event.target.closest('.tile');
		if (!tile) return;
		const box = tile.getBoundingClientRect();
		const past = box.right - (width - depth - 8);
		const short = box.left - layout.left;
		// Set outright, not added: the browser has already scrolled by its own guess.
		scroller.scrollLeft = at + (past > 0 ? past : Math.min(short, 0));
	};
</script>

<svelte:window {onkeydown} ontouchstart={halt} />

<div
	class={['scroller', native && 'native', !measured && 'waiting']}
	{@attach () => {
		measured = true;
	}}
	bind:this={scroller}
	bind:clientWidth={width}
	bind:clientHeight={height}
	onscroll={(event) => (scroll = event.currentTarget.scrollLeft)}
	onscrollend={() => (target = undefined)}
	{onwheel}
	style:--w="{layout.cell.w}px"
	style:--h="{layout.cell.h}px"
	style:--gap="{layout.gap}px"
	style:--top="{layout.top}px"
	style:--left="{layout.left}px"
>
	<!-- The scrollbar moves an empty spacer; the wall and its bend move from one number, so they can't tear. -->
	<div
		class="view"
		style:width="{native ? width + overflow : width}px"
		style:height="{layout.height}px"
		onfocusin={reveal}
	>
		<!-- Like a Panorama title, the name drifts slower than the tiles, so the wall has depth. -->
		<div
			class="name"
			style:left="{layout.left}px"
			style:translate={prefersReducedMotion.current
				? undefined
				: `${(-layout.left * 0.72 * at) / (at + width)}px 0`}
		>
			{@render name()}
		</div>
		<div class="flat" style:clip-path={curled ? `inset(0 ${depth}px 0 0)` : undefined}>
			<div class="strip" style:transform={native ? undefined : `translateX(${-at}px)`}>
				{#each layout.stretches as stretch (stretch.section.id)}
					<section aria-label={stretch.section.title}>
						{#if native}
							<div class="track" style:left="{stretch.x}px" style:width="{stretch.w}px">
								<div class={{ stuck: !stretch.section.lead || layout.tall }}>
									{@render heading(stretch, true, layout.tall)}
								</div>
							</div>
						{:else}
							<div class="heading" style:left="{stretch.x + stick(stretch)}px">
								{@render heading(stretch, true, layout.tall)}
							</div>
						{/if}
						{#snippet tiles()}
							{#each layout.tiles.filter((box) => box.section === stretch.section.id) as box (box.id)}
								{@render tile(box, true, naming && crosses(box, at, at + width) && inView(box))}
							{/each}
						{/snippet}
						{#if stretch.below}
							<div
								class="shaft"
								data-shaft={stretch.section.id}
								style:left="{stretch.tilesX - EDGE}px"
								style:top="{layout.top - EDGE}px"
								style:width="{stretch.x + stretch.w - stretch.tilesX + EDGE + 140}px"
								style:height="{layout.height - layout.top + EDGE}px"
								onscroll={(event) => (drops[stretch.section.id] = event.currentTarget.scrollTop)}
								{@attach (shaft) => {
									shaft.scrollTop = untrack(() => drops[stretch.section.id] ?? 0);
								}}
							>
								<div
									class="strip"
									style:left="{EDGE - stretch.tilesX}px"
									style:top="{EDGE - layout.top}px"
								>
									{@render tiles()}
								</div>
								<div
									class="depth"
									style:height="{layout.height - layout.top + EDGE + stretch.below * row}px"
								></div>
							</div>
						{:else}
							{@render tiles()}
						{/if}
					</section>
				{/each}
			</div>
		</div>
		{#if curled}
			<!-- Copies for the eye only. Pressing the bend pulls more of the wall round. -->
			<div
				class="bend"
				style:width="{depth}px"
				style:view-transition-name={naming ? 'bend' : undefined}
				aria-hidden="true"
				onclick={() => glide(at + (width - depth) * 0.7)}
			>
				{#each slices as slice (slice.offset)}
					{const from = $derived(at + width - depth + slice.offset)}
					{const to = $derived(from + shape.slice + 1)}
					<div
						class="slice"
						inert
						style:width="{shape.slice + 1}px"
						style:transform="translate3d({slice.x}px, 0, {slice.z}px) rotateY({-slice.angle}deg)"
						style:filter={slice.blur ? `blur(${slice.blur}px)` : undefined}
					>
						<div class="strip" style:transform="translateX({-from}px)">
							{#each layout.stretches.filter( (stretch) => crosses(stretch, from, to) ) as stretch (stretch.section.id)}
								<div class="heading" style:left="{stretch.x + stick(stretch)}px">
									{@render heading(stretch, false, layout.tall)}
								</div>
							{/each}
							{#each layout.tiles.filter((box) => crosses(box, from, to) && inView(box)) as box (`${box.section}-${box.id}`)}
								{#if deep.has(box.section)}
									<!-- Cut where the section's own scroller cuts, just under its title. -->
									<div class="strip" style:clip-path="inset({layout.top - EDGE}px -99999px 0)">
										{@render tile(lowered(box), false, false)}
									</div>
								{:else}
									{@render tile(box, false, false)}
								{/if}
							{/each}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
	<div class="spacer" style:width="{width + overflow}px"></div>
</div>

<style>
	.scroller {
		view-transition-name: wall;
		position: absolute;
		inset: 0;
		overflow: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
	}
	.waiting {
		visibility: hidden;
	}
	.view {
		position: sticky;
		left: 0;
		overflow: clip;
	}
	.flat {
		position: absolute;
		inset: 0;
	}
	.strip {
		position: absolute;
		inset: 0 auto 0 0;
		width: 0;
	}
	.heading {
		position: absolute;
		top: calc(var(--top) - var(--head) * 1.1 - var(--gap));
		width: max-content;
	}
	.shaft {
		position: absolute;
		overflow: hidden auto;
		overscroll-behavior-y: contain;
		scrollbar-width: none;
	}
	.depth {
		position: relative;
		width: 1px;
		visibility: hidden;
	}
	.name {
		z-index: 1;
		position: absolute;
		top: calc(var(--above) - var(--name) * 0.1);
	}
	.native .view {
		position: relative;
		overflow: visible;
	}
	.native .name {
		position: sticky;
		left: var(--left);
		width: max-content;
	}
	.native .view {
		padding-top: calc(var(--above) - var(--name) * 0.1);
	}
	.track {
		position: absolute;
		/* Leave the next heading a clear margin without creating a sticky scroll container. */
		overflow: clip;
		padding-right: var(--left);
		top: calc(var(--top) - var(--head) * 1.1 - var(--gap));
	}
	.stuck {
		position: sticky;
		left: var(--left);
		width: max-content;
	}
	.bend {
		position: absolute;
		inset: 0 0 0 auto;
		cursor: e-resize;
		perspective: 1120px;
		perspective-origin: -240px 50%;
	}
	.slice {
		position: absolute;
		inset: 0 auto 0 0;
		overflow: clip;
		pointer-events: none;
		transform-origin: 0 50%;
	}
	.spacer {
		position: absolute;
		top: 0;
		left: 0;
		height: 1px;
		visibility: hidden;
	}
</style>
