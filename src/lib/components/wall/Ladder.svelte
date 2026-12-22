<script lang="ts" module>
	// Shared by the tile and its copies in the bend.
	let rung = $state(1);
</script>

<script lang="ts">
	import { RUNGS } from './content';

	const top = $derived(rung === RUNGS.length);
	const hint = $derived(RUNGS[rung - 1]);
</script>

<div class="ladder">
	<h2>When I’m stuck, I ask for one hint at a time.</h2>
	<div class="rung" aria-live="polite">
		<span class="index">{String(rung).padStart(2, '0')}</span>
		<div>
			<b>{hint.name}</b>
			<span>{hint.text}</span>
		</div>
	</div>
	<button onclick={() => (rung = top ? 1 : rung + 1)}>
		<span>{top ? 'Start again' : 'Next hint'}</span>
		<span aria-hidden="true">{top ? '←' : '→'}</span>
	</button>
</div>

<style>
	.ladder {
		display: flex;
		height: 100%;
		flex-direction: column;
	}
	.ladder h2 {
		font-size: clamp(1.125rem, min(8cqw, 11cqh), 3.25rem);
		font-weight: 340;
		line-height: 1.12;
		letter-spacing: -0.035em;
	}
	.rung {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 5cqw;
	}
	.index {
		font:
			min(18cqw, 23cqh) / 1 'Departure Mono',
			monospace;
		color: var(--ember);
	}
	.rung div {
		color: var(--dim);
		font-size: clamp(0.875rem, min(4.5cqw, 6cqh), 1.5rem);
		line-height: 1.3;
	}
	b {
		display: block;
		margin-bottom: 0.25em;
		color: var(--paper);
		font-weight: 520;
	}
	button {
		display: flex;
		min-height: 3rem;
		padding-inline: var(--pad);
		justify-content: space-between;
		align-items: center;
		background: var(--ink);
		color: var(--paper);
		font-weight: 480;
		cursor: pointer;
		transition: transform 160ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	button:active {
		transform: translateY(4px);
		transition-duration: 40ms;
	}
	button:focus-visible {
		outline: 3px solid var(--ember);
		outline-offset: 2px;
	}
</style>
