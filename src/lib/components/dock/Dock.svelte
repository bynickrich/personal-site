<script lang="ts">
	import DockKey from './DockKey.svelte';
	import DockLight from './DockLight.svelte';
	import type { DockIconName } from './icons';
	import ThemeSwitch from './ThemeSwitch.svelte';

	interface DockLink {
		href: string;
		label: string;
		icon: DockIconName;
	}

	const links: DockLink[] = [
		{ href: '/', label: 'Home', icon: 'home' },
		{ href: '/work', label: 'Work', icon: 'layers' },
		{ href: '/about', label: 'About', icon: 'person' },
		{ href: '/contact', label: 'Contact', icon: 'mail' }
	];
</script>

<nav class="dock" aria-label="Primary">
	<DockLight />
	<div class="module">
		<div class="channel">
			<ul class="keys" role="list">
				{#each links as link (link.href)}
					<li><DockKey {...link} /></li>
				{/each}
			</ul>
			<span class="groove" aria-hidden="true"></span>
			<ThemeSwitch />
		</div>
	</div>
</nav>

<style>
	/* Values from the Pencil "Dock" component. Kept here: nothing else uses them. */
	.dock {
		--dock-surface: #202024;
		--dock-channel: #0e0e10;
		--dock-track: #0b0b0d;
		--dock-key-top: #323237;
		--dock-key-bottom: #25252a;
		--dock-space: 6px;

		position: fixed;
		inset-inline: 0;
		inset-block-end: max(24px, env(safe-area-inset-bottom, 0px));
		z-index: 10;
		isolation: isolate;
		inline-size: fit-content;
		margin-inline: auto;

		/* Fits a 320px viewport and keeps every key 44×44. */
		@media (width < 360px) {
			--dock-space: 4px;
		}
	}

	/* Dock Module: the machined body. Strokes are inset rings, so they add no size (as in Pencil). */
	.module {
		position: relative;
		padding: var(--dock-space);
		border-radius: 22px;
		background: var(--dock-surface);
		box-shadow:
			inset 0 0 0 1px #ffffff0d,
			inset 0 1px 0 #ffffff14,
			inset 0 -1px 0 #ff5a3638,
			0 8px 24px #00000047;

		/*
		 * Grain, standing in for the Pencil grain-fx shader (amount 0.07): static SVG
		 * noise blended over the whole module, keys included. One paint, no JS.
		 */
		&::after {
			content: '';
			position: absolute;
			inset: 0;
			border-radius: inherit;
			background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
			background-size: 128px;
			mix-blend-mode: soft-light;
			opacity: 0.35;
			pointer-events: none;
		}

		@media (forced-colors: active) {
			border: 1px solid CanvasText;
		}
	}

	/* Dock Channel: the recessed track the keys sit in. */
	.channel {
		display: flex;
		gap: var(--dock-space);
		align-items: center;
		padding: var(--dock-space);
		border-radius: 16px;
		background: var(--dock-channel);
		box-shadow:
			inset 0 0 0 1px #00000066,
			inset 0 2px 5px #00000080,
			inset 0 -1px 0 #ffffff08;
	}

	.keys {
		display: flex;
		gap: var(--dock-space);
		margin: 0;
	}

	/* Dock Groove: a 1px shadow line beside a 1px highlight line. */
	.groove {
		inline-size: 2px;
		block-size: 22px;
		background: linear-gradient(to right, #000000a6 50%, #ffffff12 50%);
	}
</style>
