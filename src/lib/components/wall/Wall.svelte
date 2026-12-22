<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { expoOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';

	import { SECTIONS, type Section } from './content';

	interface Props {
		curl: boolean;
		navigate: (id: string, replace?: boolean) => void;
		route: string;
		reading: boolean;
		scroller?: HTMLElement;
		body: Snippet<[section: Section, live: boolean]>;
		heading: Snippet<[section: Section, live: boolean]>;
		name: Snippet;
	}

	let {
		curl,
		navigate,
		route,
		reading,
		scroller = $bindable(),
		body,
		heading,
		name
	}: Props = $props();

	/** The built page can't know the screen, so it stays hidden until it has been measured. */
	let measured = $state(false);
	let width = $state(1440);
	let scroll = $state(0);
	/**
	 * Fingers get the browser's own scrolling: the wall is real content that moves with you, momentum and
	 * bounce included. The bend needs the wall moved by script, which trails a fast screen, so touch goes
	 * without it. Nothing snaps either: iOS brakes hard in any scroller that does.
	 */
	const touch = new MediaQuery('(pointer: coarse)', false);
	const native = $derived(touch.current);

	// The wall is a strip of paper: at the right edge it rounds a bend and runs toward you.
	const shape = { slice: 14, bend: 8, floor: 6, lift: 34 };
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

	// Leave a glimpse of the next chapter on the flat part, even when the bend is off.
	const curled = $derived(
		measured && !native && curl && width >= 960 && !prefersReducedMotion.current
	);
	const left = $derived(Math.min(88, Math.max(16, width * 0.05)));
	const gap = $derived(left * 1.1);
	const span = $derived(width - left - gap - width * 0.05 - (width < 960 ? 0 : depth));
	const stride = $derived(span + gap);
	const overflow = $derived(stride * (SECTIONS.length - 1));
	const at = $derived(Math.max(0, Math.min(scroll, overflow)));
	const current = $derived(Math.round(at / stride));
	const sections = $derived(SECTIONS.map((section, i) => ({ section, x: left + stride * i })));
	// Ease the neighbouring section into the background. Fade the bend as one layer
	// to keep overlapping slice edges from showing through.
	const opacity = (distance: number) =>
		Math.min(1, Math.max(0.46, 1.6 - Math.abs(distance / stride) * 1.14));
	const glide = (left: number, smooth = true): void =>
		scroller?.scrollTo({
			left,
			behavior: smooth && !prefersReducedMotion.current ? 'smooth' : 'instant'
		});

	export const currentId = () => SECTIONS[current].id;
	/** Jump without animating. Safe inside a view transition, where scroll events are paused. */
	export const place = async (left: number): Promise<void> => {
		await tick();
		glide(left, false);
		scroll = scroller?.scrollLeft ?? 0;
		await tick();
	};
	export const sectionAt = (id: string): number => {
		const index = SECTIONS.findIndex((section) => section.id === id);
		return Math.max(0, index) * stride;
	};
	let frame = 0;
	const halt = (): void => {
		cancelAnimationFrame(frame);
		frame = 0;
	};
	// Remember the chapter across resizes, including rotations while deep in the panorama.
	const mount = (node: HTMLElement) => {
		scroller = node;
		width = node.clientWidth;
		measured = true;
		const resize = new ResizeObserver(() => {
			if (node.clientWidth === width) return;
			const id = route;
			halt();
			width = node.clientWidth;
			void place(sectionAt(id));
		});
		resize.observe(node);
		return () => {
			halt();
			resize.disconnect();
			scroller = undefined;
		};
	};

	/** Sideways to a section. Further takes longer, but never long. */
	export const travel = (id: string): void => {
		halt();
		if (scroller) scroller.scrollTop = 0;
		const from = at;
		const by = Math.min(sectionAt(id), overflow) - from;
		if (prefersReducedMotion.current || Math.abs(by) < 1) return glide(from + by, false);
		if (native) return glide(from + by);
		const duration = Math.min(720, 320 + 0.22 * Math.abs(by));
		const started = performance.now();
		const move = (now: number): void => {
			const progress = Math.min(1, Math.max(0, now - started) / duration);
			if (scroller) scroller.scrollLeft = from + by * expoOut(progress);
			frame = progress < 1 ? requestAnimationFrame(move) : 0;
		};
		frame = requestAnimationFrame(move);
	};

	let target: number | undefined;
	// A swipe or a wheel can also change the current section. Replace the URL in place
	// so Back from a story returns here, without snapping the wall at the end of a gesture.
	const settle = () => {
		if (reading || frame || scroller?.clientWidth !== width) return;
		target = undefined;
		if (route !== currentId()) navigate(currentId(), true);
	};
	const onwheel = (event: WheelEvent & { currentTarget: HTMLElement }): void => {
		halt();
		const { deltaX, deltaY, deltaMode, ctrlKey, currentTarget: view } = event;
		if (ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return;
		if (view.scrollHeight > view.clientHeight + 1) return;
		const list = event.target instanceof Element && event.target.closest('[data-stack]');
		if (list && list.scrollHeight > list.clientHeight + 1) return;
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
		if (reading || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
		if (
			event.target instanceof Element &&
			event.target.closest('input,textarea,select,[contenteditable]')
		)
			return;
		if (/^(Arrow|Page|Home|End)/.test(event.key)) halt();
		if (event.key === 'ArrowRight' || event.key === 'PageDown')
			navigate(SECTIONS[Math.min(current + 1, SECTIONS.length - 1)].id);
		else if (event.key === 'ArrowLeft' || event.key === 'PageUp')
			navigate(SECTIONS[Math.max(current - 1, 0)].id);
		else if (event.key === 'Home') navigate('home');
		else if (event.key === 'End') navigate('contact');
		else return;
		event.preventDefault();
	};

	const reveal = (event: FocusEvent): void => {
		if (reading || !scroller || !(event.target instanceof HTMLElement)) return;
		// Keyboard only: a press must never move the wall under the pointer.
		if (event.target.tabIndex < 0 || !event.target.matches(':focus-visible')) return;
		const section = event.target.closest('section');
		if (!section) return;
		const rect = section.getBoundingClientRect();
		if (rect.left < 0 || rect.right > width - (curled ? depth : 0)) {
			halt();
			glide(sectionAt(section.id), false);
		}
	};
</script>

<svelte:window {onkeydown} ontouchstart={halt} />

<div
	class={['scroller', native && 'native', !measured && 'waiting']}
	{@attach mount}
	onscroll={(event) => (scroll = event.currentTarget.scrollLeft)}
	onscrollend={settle}
	{onwheel}
	style:--span="{span}px"
	style:--left="{left}px"
>
	<!-- The scrollbar moves an empty spacer; the wall and its bend move from one number, so they can't tear. -->
	<div class="view" style:width="{native ? width + overflow : width}px" onfocusin={reveal}>
		<header class="name">
			{@render name()}
			<nav aria-label="Panorama">
				<span class="position">
					{String(current + 1).padStart(2, '0')} <span>/ 0{SECTIONS.length}</span>
				</span>
				{#each [-1, 1] as direction (direction)}
					{const dest = $derived(SECTIONS[current + direction])}
					<button
						disabled={!dest}
						aria-label={`${direction === 1 ? 'Next' : 'Previous'} section${dest ? ', ' + dest.title : ''}`}
						onclick={() => dest && navigate(dest.id)}
					>
						<svg
							viewBox="0 0 24 24"
							aria-hidden="true"
							style:rotate={direction === -1 ? '180deg' : undefined}
						>
							<path d="M3 12h17m-8-8 8 8-8 8" stroke-width="2" stroke="currentColor" fill="none" />
						</svg>
					</button>
				{/each}
			</nav>
		</header>
		{#snippet chapter(section: Section, x: number, live: boolean)}
			<section
				aria-label={section.title}
				id={live ? section.id : undefined}
				style:left="{x}px"
				style:opacity={live ? opacity(x - left - at) : undefined}
			>
				<div class="heading">{@render heading(section, live)}</div>
				<div class="body">{@render body(section, live)}</div>
			</section>
		{/snippet}
		<div class="flat" style:clip-path={curled ? `inset(0 ${depth}px 0 0)` : undefined}>
			<div class="strip" style:transform={native ? undefined : `translateX(${-at}px)`}>
				{#each sections as { section, x } (section.id)}
					{@render chapter(section, x, true)}
				{/each}
			</div>
		</div>
		{#if curled}
			<!-- Copies for the eye only. Pressing the bend pulls more of the wall round. -->
			<div
				class="bend"
				style:opacity={opacity(stride - ((at + width * 0.05) % stride) + width * 0.05)}
				style:width="{depth}px"
				aria-hidden="true"
				onclick={() => navigate(SECTIONS[Math.min(current + 1, SECTIONS.length - 1)].id)}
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
							{#each sections.filter(({ x }) => x < to && x + span > from) as { section, x } (section.id)}
								{@render chapter(section, x, false)}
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
		height: 100%;
		min-height: calc(var(--above) + var(--name) + var(--head) * 1.2 + 30.5rem);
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
	section {
		position: absolute;
		inset-block: calc(var(--above) + var(--name) + clamp(1rem, 3.5vh, 3rem))
			clamp(1.25rem, 5.5vh, 5rem);
		width: var(--span);
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		gap: clamp(1.25rem, 3.8vh, 3.75rem);
	}
	.body {
		container-type: size;
	}
	.name {
		z-index: 1;
		position: absolute;
		top: var(--above);
		left: var(--left);
		width: calc(100vw - 2 * var(--left));
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.native .view {
		position: relative;
		overflow: visible;
		padding-top: var(--above);
	}
	.native .name {
		position: sticky;
	}
	nav {
		display: flex;
		align-items: center;
		gap: clamp(0.375rem, 1vw, 1rem);
	}
	.position {
		margin-right: 0.65rem;
		font:
			clamp(0.875rem, 1.2vw, 1.125rem) 'Departure Mono',
			monospace;
	}
	.position span {
		color: var(--mute);
	}
	button {
		display: grid;
		place-items: center;
		width: clamp(2.5rem, 3.6vw, 3.5rem);
		aspect-ratio: 1;
		border: 1.5px solid currentColor;
		border-radius: 50%;
		cursor: pointer;
	}
	button svg {
		width: 55%;
	}
	button:disabled {
		color: var(--line);
		cursor: default;
	}
	button:enabled:is(:hover, :focus-visible) {
		color: var(--ember);
	}
	button:active {
		scale: 0.94;
	}
	@media (max-width: 48rem) {
		.position {
			display: none;
		}
	}
	@media (max-width: 47.5rem) {
		.view {
			min-height: calc(var(--above) + max(2.5rem, var(--name)) + var(--head) * 1.2 + 36rem);
		}
		section {
			inset-block: calc(var(--above) + max(2.5rem, var(--name)) + 1.25rem) 1.5rem;
			gap: 1.25rem;
		}
	}
	@media (max-width: 22rem) {
		.view {
			min-height: 44rem;
		}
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
