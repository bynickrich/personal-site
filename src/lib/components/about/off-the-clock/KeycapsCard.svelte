<!--
	C — Keycaps: raised like the dock keys (H sits sunk and lit); hover sinks 3px
	and lights the legend; pressed (pressable) bottoms out with a thock.
-->
<script lang="ts">
	import { pressable } from '#lib/components/dock/pressable.js';

	import { keycaps } from '../content';
	import InterestCard from './InterestCard.svelte';
</script>

<InterestCard
	letter="C"
	icon="keyboard"
	basis={548}
	body="Daily driver: a QK Alice Duo. Lubed switches, foam mods, keycaps I can't justify. Typing should feel as good as it sounds."
	note="↳ hover: keycap sinks 3px, legend lights ember · click: plays a thock"
>
	{#snippet title()}Thock, tuned<br /> by hand.{/snippet}

	<div class="keycaps" role="group" aria-label="Keycaps: press one for a thock">
		{#each keycaps as key (key)}
			<button type="button" class={['keycap', key === 'H' && 'lit']} {@attach pressable}>
				{key}
			</button>
		{/each}
	</div>
</InterestCard>

<style>
	.keycaps {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding-block-start: 8px;
	}

	.keycap {
		--key-top: light-dark(#f7f5f1, #34343a);
		--key-bottom: light-dark(#e6e2da, #25252a);

		display: grid;
		place-items: center;
		inline-size: 56px;
		block-size: 56px;
		padding: 0;
		border: 1px solid var(--rule-soft);
		border-radius: 10px;
		background: linear-gradient(var(--key-top), var(--key-bottom));
		box-shadow: 0 4px 6px light-dark(#3a2c1f2e, #00000052);
		color: var(--color-text);
		font: 400 16px/24px var(--font-mono);
		cursor: pointer;
		appearance: none;

		&.lit,
		&:hover {
			--key-top: light-dark(#e3d3c8, #1a1a1e);
			--key-bottom: light-dark(#eee5dd, #202024);

			box-shadow: 0 1px 2px light-dark(#5a2a1a47, #00000080);
			color: var(--color-ember);
		}

		&:hover {
			translate: 0 3px;
		}

		&:global([data-pressed]) {
			translate: 0 4px;
			box-shadow: inset 0 2px 6px light-dark(#5a2a1a59, #000000a6);
		}

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 3px;
		}
	}

	@container style(--motion: full) {
		.keycap {
			transition:
				translate 120ms var(--ease),
				box-shadow 120ms var(--ease),
				color 120ms var(--ease);
		}
	}
</style>
