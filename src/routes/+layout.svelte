<script lang="ts">
	import '#lib/styles/reset.css';
	import favicon from '#lib/assets/mark.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link
		rel="preload"
		href="/fonts/inter-latin-variable.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

{@render children()}

<style>
	/* The wall only comes in dark, whatever the system prefers. */
	:global(html) {
		background: #1b1a18;
		color-scheme: dark;
	}
</style>
