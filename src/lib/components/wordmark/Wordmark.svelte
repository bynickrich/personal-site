<!--
	Pencil "Top Bar" / "Wordmark": the name centred over every page, set in the
	serif at 20px on phones, 24px from md. Links home except on the home page.
-->
<script lang="ts">
	import { page } from '$app/state';

	const isHome = $derived(page.url.pathname === '/');
</script>

<header class="wordmark">
	{#if isHome}
		<p>Nick Richardson</p>
	{:else}
		<a href="/">Nick Richardson</a>
	{/if}
</header>

<style>
	.wordmark {
		grid-column: 1 / -1;
		justify-self: center;
		/* Pencil "Top Bar": 24px down (16px on desktop), so 24px clear the column
		   indices beneath it (ColumnGrid: 80px tablet, 72px desktop). */
		margin-block-start: 24px;
		font: 400 20px/24px var(--font-serif);

		@media (width >= 768px) {
			font-size: 24px;
			line-height: 32px;
		}

		@media (width >= 1024px) {
			margin-block-start: 16px;
		}
	}

	a {
		color: inherit;
		text-decoration: none;

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 4px;
		}
	}
</style>
