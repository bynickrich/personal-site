<script lang="ts">
	interface Props {
		/** 0 to 1. */
		progress: number;
		/** Where each chapter starts, 0 to 1. */
		marks: number[];
	}
	let { progress, marks }: Props = $props();
	const TICKS = Array.from({ length: 61 }, (_, tick) => tick / 60);
</script>

<div class="ruler" aria-hidden="true">
	{#each TICKS as at (at)}<i style:top="{at * 100}%"></i>{/each}
	{#each marks as at (at)}<i class="mark" style:top="{at * 100}%"></i>{/each}
	<b style:top="{progress * 100}%">{progress.toFixed(2)}</b>
</div>

<style>
	.ruler {
		position: relative;
		width: 4.5rem;
		height: 100%;
	}
	i {
		position: absolute;
		right: 0;
		width: 0.625rem;
		height: 1px;
		background: var(--line);
	}
	.mark {
		width: 1.25rem;
		background: var(--paper);
	}
	b {
		position: absolute;
		right: 0;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		translate: 0 -50%;
		color: var(--ember);
		font:
			0.875rem 'Departure Mono',
			monospace;
	}
	b::after {
		content: '';
		width: 1.75rem;
		height: 3px;
		background: currentColor;
	}
</style>
