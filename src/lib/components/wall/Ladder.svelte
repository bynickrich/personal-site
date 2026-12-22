<script lang="ts" module>
	// Shared by the tile and its copies in the bend.
	let rung = $state(1);
</script>

<script lang="ts">
	import { RUNGS } from './content';

	const top = $derived(rung === RUNGS.length);
</script>

<div class="ladder">
	<h2>When I’m stuck, it climbs one rung at a time</h2>
	<ol role="list" aria-live="polite">
		{#each RUNGS.slice(0, rung) as step (step.name)}
			<li><b>{step.name}</b><span>{step.text}</span></li>
		{/each}
	</ol>
	<button onclick={() => (rung = top ? 1 : rung + 1)}>{top ? 'Start again' : 'Hint'}</button>
</div>

<style>
	.ladder {
		display: flex;
		height: 100%;
		flex-direction: column;
	}
	h2 {
		max-width: 12em;
	}
	ol {
		flex: 1;
		min-height: 0;
		margin-block: 1rem 0.75rem;
	}
	li {
		display: grid;
		padding-block: clamp(0.2rem, 1.1cqh, 0.5rem);
		border-top: 1px solid var(--line);
		line-height: 1.25rem;
	}
	li span {
		color: var(--dim);
	}
	@container (min-width: 24rem) {
		li {
			grid-template-columns: 11rem 1fr;
		}
	}
	button {
		height: 3rem;
		flex: none;
		background: var(--ink);
		color: var(--paper);
		font-weight: 700;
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
