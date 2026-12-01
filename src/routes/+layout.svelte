<script lang="ts">
	import '#lib/styles/global.css';
	import interTightLatin from '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2?url';

	import favicon from '#lib/assets/mark.svg';
	import Navbar from '#lib/components/Navbar.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preload" href={interTightLatin} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<Navbar />
<main class="grid">
	{@render children()}
</main>
