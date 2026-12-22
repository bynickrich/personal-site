<script lang="ts" module>
	import { SKILLS } from './content';

	// One path per level, even in the bend, with one square per topic.
	const columns = 18;
	const total = SKILLS.reduce((sum, skill) => sum + skill.count, 0);
	const rows = Math.ceil(total / columns);
	const paths = SKILLS.map(({ level, count }, index) => {
		const start = SKILLS.slice(0, index).reduce((sum, skill) => sum + skill.count, 0);
		const d = Array.from({ length: count }, (_, i) => {
			const cell = i + start;
			return `M${(cell % columns) * 10 + 1} ${Math.floor(cell / columns) * 10 + 1}h8v8h-8Z`;
		}).join('');
		return { level, d };
	});
</script>

<div class="map">
	<div class="caption">
		<h3>{total} Svelte skills</h3>
		<time datetime="2026-12-21">21 Dec 2026</time>
	</div>
	<svg viewBox="0 0 {columns * 10} {rows * 10}" preserveAspectRatio="none" aria-hidden="true">
		{#each paths as { level, d } (level)}
			<path {d} data-level={level} />
		{/each}
	</svg>
	<ul role="list">
		{#each SKILLS as { level, label, count } (level)}
			<li><i data-level={level} aria-hidden="true"></i>{label}<b>{count}</b></li>
		{/each}
	</ul>
</div>

<style>
	.map {
		display: grid;
		height: 100%;
		grid-template-rows: auto 1fr auto;
		padding-block: 4cqh;
		gap: 5cqh;
	}
	.caption {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}
	h3 {
		font-size: clamp(1.125rem, 6cqw, 2.5rem);
		letter-spacing: -0.04em;
		line-height: 1.05;
	}
	time {
		font:
			clamp(0.6875rem, 3cqw, 1rem) 'Departure Mono',
			monospace;
		color: var(--mute);
		text-transform: uppercase;
	}
	svg {
		width: 100%;
		height: 100%;
		min-height: 0;
	}
	[data-level='3'] {
		color: var(--ember);
	}
	[data-level='2'] {
		color: var(--paper);
	}
	[data-level='1'] {
		color: var(--mute);
	}
	[data-level='0'] {
		color: var(--line);
	}
	path {
		fill: currentColor;
	}
	path[data-level='0'] {
		fill: none;
		stroke: currentColor;
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	li {
		display: grid;
		grid-template-columns: 1.5em 1fr auto;
		align-items: center;
		color: var(--dim);
		font-size: clamp(0.9375rem, 3.85cqw, 1.5rem);
		line-height: 1.65;
	}
	b {
		font-family: 'Departure Mono', monospace;
		font-size: 0.92em;
		font-weight: 400;
		color: var(--paper);
	}
	i {
		width: 0.75em;
		height: 0.75em;
		background: currentColor;
	}
	i[data-level='0'] {
		border: 1px solid;
		background: none;
	}
	@container (height < 24rem) {
		.map {
			padding-block: 2cqh;
			gap: 4cqh;
		}
		ul {
			display: grid;
			grid-template-columns: 1.2fr 1fr;
			column-gap: 6cqw;
		}
		li {
			grid-template-columns: 1.25em 1fr auto;
			font-size: clamp(0.8125rem, 4.5cqw, 1rem);
		}
	}
</style>
