<script lang="ts">
	import '#lib/styles/global.css';
	import geistLatin from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';

	import favicon from '#lib/assets/mark.svg';
	import Dock from '#lib/components/dock/Dock.svelte';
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
	{@render children()}
</main>
<Dock />

<style>
	main {
		padding-block-end: calc(var(--dock-clearance) + env(safe-area-inset-bottom, 0px));
	}
</style>
