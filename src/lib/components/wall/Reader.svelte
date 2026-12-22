<script lang="ts">
	import { tick, untrack, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { prefersReducedMotion } from 'svelte/motion';

	import mark from '#lib/assets/mark.svg';

	import { SECTIONS } from './content';
	import type { Story } from './stories';

	interface Props {
		story: Story;
		origin?: HTMLElement;
		close: () => void;
		duration: number;
		children: Snippet;
	}

	let { story, origin, close, duration, children }: Props = $props();
	const category = $derived(SECTIONS.find(({ id }) => id === story.parent)?.title);

	let dialog: HTMLDialogElement | undefined;
	let flight: Animation | undefined;
	let closing = $state(false);
	let backdrop = false;

	// Measure again on the way out, in case the wall changed size while reading.
	const animate = (node: HTMLDialogElement, reverse = false): Animation | undefined => {
		if (!duration || prefersReducedMotion.current) return;
		const tile = origin?.closest('.tile')?.getBoundingClientRect();
		const full = node.getBoundingClientRect();
		const start =
			tile?.width && tile.height
				? `translate(${tile.left - full.left}px, ${tile.top - full.top}px) scale(${tile.width / full.width}, ${tile.height / full.height})`
				: 'none';
		return node.animate(
			[
				{ transform: start, opacity: 0 },
				{ transform: 'none', opacity: 1 }
			],
			{
				duration: duration * (reverse ? 0.75 : 1),
				direction: reverse ? 'reverse' : 'normal',
				easing: 'cubic-bezier(.18,.82,.22,1)',
				fill: 'both'
			}
		);
	};

	const open: Attachment<HTMLDialogElement> = (node) => {
		dialog = node;
		node.showModal();
		flight = untrack(() => animate(node));
		return () => {
			flight?.cancel();
			node.close();
		};
	};

	export const collapse = async (): Promise<void> => {
		if (!dialog || prefersReducedMotion.current) return;
		if (!closing) {
			closing = true;
			if (flight?.playState === 'running') flight.reverse();
			else flight = animate(dialog, true);
		}
		// Another navigation may have already removed the reader.
		await flight?.finished.catch(() => undefined);
	};

	// Key just the scroller so a sibling starts at the top without reopening the dialog.
	const focusStory: Attachment<HTMLElement> = (scroll) => {
		void tick().then(() => {
			if (!scroll.isConnected) return;
			const anchor = location.hash && document.getElementById(location.hash.slice(1));
			if (anchor && scroll.contains(anchor)) {
				anchor.scrollIntoView({ block: 'start' });
				anchor.focus({ preventScroll: true });
			} else {
				scroll.querySelector('h1')?.focus({ preventScroll: true });
			}
		});
	};
</script>

<dialog
	{@attach open}
	data-closing={closing || undefined}
	aria-labelledby="title-{story.id}"
	oncancel={(event) => {
		event.preventDefault();
		if (!closing) close();
	}}
	onpointerdown={(event) => (backdrop = event.target === event.currentTarget && event.button === 0)}
	onpointerup={(event) => {
		if (backdrop && event.target === event.currentTarget && !closing) close();
		backdrop = false;
	}}
>
	<header>
		<div><img src={mark} alt="" width="21" height="21" />{category}</div>
		<button onclick={() => !closing && close()}>
			Close
			<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
				<path d="M4 4l16 16M20 4 4 20" stroke="currentColor" stroke-width="2" />
			</svg>
		</button>
	</header>
	{#key story.id}
		<div class="scroll" {@attach focusStory}>
			{@render children()}
		</div>
	{/key}
</dialog>

<style>
	dialog {
		position: fixed;
		inset: 0;
		width: min(82vw, 68rem);
		max-width: none;
		height: 84dvh;
		max-height: none;
		margin: auto;
		padding: 0;
		overflow: hidden;
		border: 1px solid var(--line);
		background: var(--ground);
		color: var(--paper);
		transform-origin: top left;
	}
	dialog[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
	}
	dialog::backdrop {
		background-color: rgb(0 0 0 / 65%);
	}
	@media (prefers-reduced-motion: no-preference) {
		dialog::backdrop {
			transition: background-color 220ms;
		}
		dialog[data-closing]::backdrop {
			background-color: transparent;
		}
		@starting-style {
			dialog[open]::backdrop {
				background-color: transparent;
			}
		}
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: clamp(3.75rem, 8dvh, 5rem);
		padding-inline: max(1rem, 5%);
		border-bottom: 1px solid var(--line);
	}
	header div,
	button {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}
	header div {
		font-size: clamp(1rem, 2vw, 1.5rem);
		font-weight: 600;
		letter-spacing: -0.035em;
	}
	button {
		min-height: 2.75rem;
		font-weight: 550;
		cursor: pointer;
	}
	button:is(:hover, :focus-visible) {
		color: var(--ember);
	}
	button:focus-visible {
		outline: 2px solid;
		outline-offset: 2px;
	}
	.scroll {
		overflow: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--line) transparent;
	}
	@media (max-width: 48rem) {
		dialog {
			width: calc(100vw - 1rem);
			height: 94dvh;
		}
	}
</style>
