<svelte:head>
	<title>NR - Design Engineer</title>
	<meta
		name="description"
		content="Nick Richardson is a design engineer who brings product design and frontend development together."
	/>
</svelte:head>

<div class="top-line subgrid">
	<div class="top-line-start">
		<div class="block"></div>
		<p>NR-00 / Index</p>
	</div>
	<p class="top-line-middle">Design engineer · 10 yrs design systems · currently PMI Catalyst</p>
	<p class="top-line-end">+ 001</p>
</div>
<p class="tag">vol. 01 <br /> portfolio 2026</p>
<h1>Design that ships as code<span class="dot">.</span></h1>

<style>
	/*
	 * Placement follows --grid-columns (4 mobile, 6 sm, 8 md, 12 lg), so nothing
	 * lands on a line past the grid's last column. Negative lines count from the end.
	 */
	h1 {
		grid-column: 1 / -1;
		/* 56px on phones up to the Pencil 120px on wide desktops; rem-based, so it
		   follows the visitor's text size. */
		font-size: clamp(3.5rem, 2rem + 6vw, 7.5rem);
		line-height: 1;

		@media (width >= 768px) {
			grid-column: 3 / -1;
		}

		@media (width >= 1024px) {
			grid-column: 3 / 9;
		}
	}

	.dot {
		color: var(--color-ember);
	}

	.tag {
		font-family: var(--font-mono);
		font-size: 11px;
		grid-column: 1 / 3;
		color: var(--color-text-muted);
		text-transform: uppercase;
		padding-block-start: 2rem;
	}

	.top-line {
		grid-column: 1 / -1;
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--color-text-muted);
		text-transform: uppercase;
	}

	.block {
		height: 8px;
		width: 8px;
		background-color: var(--color-ember);
	}

	.top-line-start {
		display: flex;
		gap: 8px;
		grid-column: 1 / 3;
		align-items: center;
	}

	/* Mobile: its own row under the index line. md and up: between start and end. */
	.top-line-middle {
		grid-row: 2;
		grid-column: 1 / -1;
		margin-block-start: 0.5rem;

		@media (width >= 768px) {
			grid-row: 1;
			grid-column: 3 / -2;
			margin-block-start: 0;
		}

		@media (width >= 1024px) {
			grid-column: 6 / -2;
		}
	}

	.top-line-end {
		grid-row: 1;
		grid-column: -2 / -1;
	}
</style>
