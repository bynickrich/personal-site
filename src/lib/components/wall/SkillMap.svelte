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
		gap: 1rem;
	}
	.grid {
		--size: clamp(0.5rem, calc((100cqw - 3rem) / 12), 1.15rem);
		display: grid;
		min-height: 0;
		flex: 1;
		grid-template-columns: repeat(auto-fill, var(--size));
		grid-auto-rows: var(--size);
		gap: 0.25rem;
		overflow: clip;
	}
	/* Wide and short on phones, so the squares shrink to keep all of them in view. */
	@container (min-width: 16rem) {
		.grid {
			--size: calc((100cqw - 5rem) / 20);
		}
	}
	i {
		box-shadow: inset 0 0 0 1px var(--mute);
	}
	[data-level='1'] {
		background: #6b665e;
		box-shadow: none;
	}
	[data-level='2'] {
		background: var(--mute);
		box-shadow: none;
	}
	[data-level='3'] {
		background: var(--paper);
		box-shadow: none;
	}
	li {
		display: grid;
		grid-template-columns: 1.25rem 1fr auto;
		align-items: center;
		color: var(--dim);
		line-height: 1.375rem;
	}
	li i {
		width: 0.625rem;
		height: 0.625rem;
	}
</style>
