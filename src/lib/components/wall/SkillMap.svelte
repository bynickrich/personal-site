<script lang="ts">
	import { SKILLS } from './content';

	const squares = SKILLS.flatMap(({ level, count }) =>
		Array.from({ length: count }, (_, index) => ({ id: `${level}-${index}`, level }))
	);
</script>

<div class="map">
	<h2>{squares.length} things to learn</h2>
	<div class="grid" aria-hidden="true">
		{#each squares as { id, level } (id)}<i data-level={level}></i>{/each}
	</div>
	<ul role="list">
		{#each SKILLS as { level, label, count } (level)}
			<li><i data-level={level} aria-hidden="true"></i><span>{label}</span><span>{count}</span></li>
		{/each}
	</ul>
</div>

<style>
	.map {
		display: flex;
		height: 100%;
		flex-direction: column;
		gap: min(1rem, 4cqh);
	}
	/* Twenty columns and nine rows keep every topic visible, including on short screens. */
	.grid {
		display: grid;
		min-height: 0;
		flex: 1;
		container-type: size;
		grid-template-columns: repeat(20, 1fr);
		grid-template-rows: repeat(9, 1fr);
		gap: 3px;
	}
	.grid i {
		align-self: center;
		justify-self: center;
		width: min(100%, (100cqh - 24px) / 9);
		aspect-ratio: 1;
	}
	i {
		box-shadow: inset 0 0 0 1px var(--face);
	}
	[data-level='1'] {
		background: repeating-conic-gradient(var(--mute) 0 25%, transparent 0 50%) 0 0 / 4px 4px;
		box-shadow: none;
	}
	[data-level='2'] {
		background: var(--paper);
		box-shadow: none;
	}
	[data-level='3'] {
		background: var(--ember);
		box-shadow: none;
	}
	li {
		display: grid;
		grid-template-columns: 1.25rem 1fr auto;
		align-items: center;
		color: var(--dim);
		line-height: 1.375rem;
	}
	li span:last-child {
		font-family: 'Departure Mono', monospace;
	}
	@container (max-height: 17rem) {
		li {
			font-size: 0.875rem;
			line-height: 1.15rem;
		}
	}
	li i {
		width: 0.625rem;
		height: 0.625rem;
	}
</style>
