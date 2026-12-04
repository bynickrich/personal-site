<!--
	Pencil "Column Grid", the same on every page: a hairline at the start of each
	column of the page grid and one at its end, with the column's index at the top.
	It lives in the root layout, inside <main class="grid">, so it always lines up
	with the content and runs the full height of the page.

	Rules start at the index row: 80px down on tablet, 72px on desktop (just under
	the wordmark). Phones run them from the top of the page without indices, as in
	"About — Mobile": a 390px screen has no room for them beside the wordmark.
-->
<script lang="ts">
	/* One per column of the widest grid; those past --grid-columns are hidden. */
	const columns = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
</script>

<div class="column-grid" aria-hidden="true">
	{#each columns as column (column)}
		<span>{column}</span>
	{/each}
</div>

<style>
	.column-grid {
		/* Pencil overlay-04. */
		--rule: light-dark(#18181b0f, #ffffff0a);

		position: absolute;
		inset: 0 0 0;
		z-index: -1;
		display: grid;
		grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));
		align-items: start;
		column-gap: var(--grid-gutter);
		border-inline-end: 1px solid var(--rule);
		pointer-events: none;

		@media (width >= 768px) {
			inset-block-start: 80px;
		}

		@media (width >= 1024px) {
			inset-block-start: 72px;
		}

		@media (forced-colors: active) {
			display: none;
		}
	}

	span {
		block-size: 100%;
		border-inline-start: 1px solid var(--rule);
		color: var(--color-text-faint);
		font: 400 10px/16px var(--font-mono);
		letter-spacing: 1px;

		@media (width < 768px) {
			font-size: 0;
		}

		@media (width >= 768px) {
			padding-inline-start: 6px;
		}

		@media (width >= 1024px) {
			padding-inline-start: 8px;
		}
	}

	/* One rule per column of the current grid (4, 6, 8, then 12). */
	span:nth-child(n + 5) {
		display: none;
	}

	@media (width >= 640px) {
		span:nth-child(-n + 6) {
			display: block;
		}
	}

	@media (width >= 768px) {
		span:nth-child(-n + 8) {
			display: block;
		}
	}

	@media (width >= 1024px) {
		span:nth-child(n) {
			display: block;
		}
	}
</style>
