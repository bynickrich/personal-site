<script lang="ts" module>
	const WAYS = ['North', 'East', 'South', 'West'] as const;
	// Shared by the tile and its copies in the bend.
	let from = $state(0);
</script>

<script lang="ts">
	interface Props {
		/** Lets you choose the approach. Without it, this is a picture. */
		pick?: boolean;
	}
	let { pick = false }: Props = $props();
</script>

<div class="junction">
	<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
		<path
			class="kerb"
			d="M68 4V60Q68 68 60 68H4M132 4V60Q132 68 140 68H196M68 196V140Q68 132 60 132H4M132 196V140Q132 132 140 132H196"
		/>
		<g class="moves" style:rotate="{(pick ? from : 0) * 90}deg">
			<path d="M84 14V178M78 171L84 179L90 171" />
			<path d="M76 14V70Q76 84 62 84H22M29 78L21 84L29 90" />
			<path d="M92 14V98Q92 116 110 116H178M171 110L179 116L171 122" />
		</g>
	</svg>
	{#if pick}
		<div class="ways">
			{#each WAYS as way, index (way)}
				<button aria-pressed={from === index} onclick={() => (from = index)}>{way}</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.junction {
		display: flex;
		height: 100%;
		flex-direction: column;
		gap: 1rem;
	}
	svg {
		min-height: 0;
		flex: 1;
	}
	path {
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.kerb {
		stroke: var(--line);
		stroke-width: 1.5;
	}
	.moves {
		stroke: var(--ember);
		stroke-width: 4;
		transform-origin: 100px 100px;
		transition: rotate 420ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	.ways {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
	}
	button {
		height: 3rem;
		background: var(--face);
		color: var(--paper);
		font-weight: 700;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: var(--paper);
		color: var(--ink);
	}
	button:focus-visible {
		outline: 3px solid var(--ember);
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.moves {
			transition: none;
		}
	}
</style>
