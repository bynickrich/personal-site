<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	import type { Section } from './content';
	import { plan, type Box, type Stretch } from './layout';

	interface Props {
		sections: Section[];
		curl: boolean;
		scroller?: HTMLElement;
		/** Names the tiles on screen, so a view transition can move each one. */
		naming: boolean;
		tile: Snippet<[box: Box, live: boolean, named: boolean]>;
		heading: Snippet<[stretch: Stretch, live: boolean, tall: boolean]>;
	}

	let { sections, curl, scroller = $bindable(), naming, tile, heading }: Props = $props();

	/** The built page can't know the screen, so it stays hidden until it has been measured. */
	let measured = $state(false);
	let width = $state(1440);
	let height = $state(900);
	let scroll = $state(0);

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
	const curled = $derived(measured && curl && overflow > 1 && !prefersReducedMotion.current);
	/** Phones settle on whole pairs of columns. */
	const stops = $derived(
		layout.tall
			? layout.stretches.flatMap(({ tilesX, w }) => {
					const page = (layout.cell.w + 8) * 2;
					return Array.from({ length: Math.round(w / page) }, (_, n) => tilesX + n * page);
				})
			: []
	);

	const crosses = (box: { x: number; w: number }, from: number, to: number): boolean =>
		box.x < to && box.x + box.w > from;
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
	export const travel = (id: string): void => glide(sectionAt(id));

	let target: number | undefined;
	const onwheel = (event: WheelEvent & { currentTarget: HTMLElement }): void => {
		const { deltaX, deltaY, deltaMode, ctrlKey, currentTarget: view } = event;
		if (ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return;
		if (view.scrollHeight > view.clientHeight + 1) return;
		// Let a scrollable list or textarea use the wheel until it runs out.
		for (let el = event.target; el instanceof Element && el !== view; el = el.parentElement) {
			const room = deltaY > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
			if (room > 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
		}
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
		const box = (event.target.closest('.tile') ?? event.target).getBoundingClientRect();
		const past = box.right - (width - depth - 8);
		const short = box.left - layout.left;
		// Set outright, not added: the browser has already scrolled by its own guess.
		scroller.scrollLeft = at + (past > 0 ? past : Math.min(short, 0));
	};
</script>

<svelte:window {onkeydown} />

<div
	class={['scroller', layout.tall && 'snap', !measured && 'waiting']}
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
>
	<!-- The scrollbar moves an empty spacer; the wall and its bend move from one number, so they can't tear. -->
	<div class="view" style:width="{width}px" style:height="{layout.height}px" onfocusin={reveal}>
		<div class="flat" style:clip-path={curled ? `inset(0 ${depth}px 0 0)` : undefined}>
			<div class="strip" style:transform="translateX({-at}px)">
				{#each layout.stretches as stretch (stretch.section.id)}
					<section aria-label={stretch.section.title}>
						<div class="heading" style:left="{stretch.x + stick(stretch)}px">
							{@render heading(stretch, true, layout.tall)}
						</div>
						{#each layout.tiles.filter((box) => box.x >= stretch.x && box.x < stretch.x + stretch.w) as box (box.id)}
							{@render tile(box, true, naming && crosses(box, at, at + width))}
						{/each}
					</section>
				{/each}
			</div>
		</div>
		{#if curled}
			<!-- Copies for the eye only. Pressing the bend pulls more of the wall round. -->
			<div
				class="bend"
				style:width="{depth}px"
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
							{#each layout.tiles.filter((box) => crosses(box, from, to)) as box (box.id)}
								{@render tile(box, false, false)}
							{/each}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
	<div class="spacer" style:width="{width + overflow}px">
		{#each stops as stop (stop)}<i style:left="{stop - layout.left}px"></i>{/each}
	</div>
</div>

<style>
	.scroller {
		position: absolute;
		inset: 0;
		overflow: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
	}
	.waiting {
		visibility: hidden;
	}
	.snap {
		scroll-snap-type: x proximity;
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
		top: 0;
		width: max-content;
	}
	.bend {
		position: absolute;
		inset: 0 0 0 auto;
		cursor: e-resize;
		perspective: 1120px;
		perspective-origin: -240px 50%;
		view-transition-name: bend;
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
	.spacer i {
		position: absolute;
		width: 1px;
		height: 1px;
		scroll-snap-align: start;
	}
</style>
