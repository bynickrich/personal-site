<script lang="ts">
	import '#lib/styles/global.css';
	import geistLatin from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';

	import favicon from '#lib/assets/mark.svg';
	import ColumnGrid from '#lib/components/column-grid/ColumnGrid.svelte';
	import Dock from '#lib/components/dock/Dock.svelte';
	import Wilhelmus from '#lib/components/wilhelmus/Wilhelmus.svelte';
	import Wordmark from '#lib/components/wordmark/Wordmark.svelte';
	import { grain } from '#lib/grain.js';

	let { children } = $props();

	/* One grain tile for the whole page; global.css and the settings popover overlay it. */
	$effect(() => grain(document.documentElement));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preload" href={geistLatin} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<main class="grid">
	<ColumnGrid />
	<Wordmark />
	{@render children()}
</main>
<div class="viewport-fade" aria-hidden="true"></div>
<Dock />
<Wilhelmus />

<style>
	/*
	 * Pencil "Viewport Fade": the page softens into the background behind the dock.
	 * Pencil's shader blurs progressively (up to 10px, 12px on phones) and fades
	 * 55% (70% on phones) to the page colour; a masked backdrop blur plus a
	 * gradient gets the same look without a canvas.
	 */
	.viewport-fade {
		--fade: 70%;

		position: fixed;
		inset: auto 0 0;
		z-index: 9;
		block-size: calc(var(--dock-clearance) + 60px + env(safe-area-inset-bottom, 0px));
		background: linear-gradient(
			transparent,
			color-mix(in srgb, var(--color-bg) var(--fade), transparent)
		);
		-webkit-backdrop-filter: blur(12px);
		backdrop-filter: blur(12px);
		mask-image: linear-gradient(transparent, #000 75%);
		pointer-events: none;

		@media (width >= 640px) {
			--fade: 55%;

			block-size: calc(var(--dock-height) + var(--dock-offset) + 32px);
			-webkit-backdrop-filter: blur(10px);
			backdrop-filter: blur(10px);
		}

		@media (forced-colors: active) {
			display: none;
		}
	}

	/* The column grid sits behind everything in main, across its full height. */
	main {
		position: relative;
		isolation: isolate;
		padding-block-end: calc(var(--dock-clearance) + env(safe-area-inset-bottom, 0px));
	}
</style>
