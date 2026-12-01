<svelte:head>
	<title>Nick Richardson - Design Engineer</title>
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
	<p>+ 001</p>
</div>
<p class="tag">vol. 01 <br /> portfolio 2026</p>
<h1>Design that ships as code<span class="dot">.</span></h1>

<style>
	h1 {
		grid-column: 3 / 9;
		font-size: 7.5rem;
		line-height: 120px;
	}
	.dot {
		color: var(--color-ember);
	}

	.tag {
		font-family: var(--font-pixel);
		font-size: 11px;
		grid-column: 1 / 3;
		color: var(--color-bone-dim);
		text-transform: uppercase;
		padding-block-start: 2rem;
	}

	.top-line {
		grid-column: span 12;
		font-family: var(--font-pixel);
		font-size: 11px;
		color: var(--color-bone-dim);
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

	.top-line-middle {
		grid-column: 6 / 12;
	}
</style>
