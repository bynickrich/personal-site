<!-- A — Player 2: each hover ticks the bar forward 1%, never quite done. -->
<script lang="ts">
	import Icon from '#lib/components/icon/Icon.svelte';

	import InterestCard from './InterestCard.svelte';

	const uid = $props.id();

	let loaded = $state(68);
</script>

<InterestCard
	class="family"
	letter="A"
	icon="heart"
	basis={752}
	bodyWidth={460}
	body="Bedtime stories, block towers and the best kind of chaos. Soon to be a two-player game."
	note="↳ hover: bar ticks forward 1% and the P2 spinner speeds up"
	onpointerenter={() => (loaded = Math.min(loaded + 1, 99))}
>
	{#snippet title()}Dad of one,<br /> with one more on the way.{/snippet}

	<div class="meter">
		<div class="labels label">
			<span class="strong" id="{uid}-label">Player 2 loading…</span>
			<span>{`${loaded}%  · ETA spring`}</span>
		</div>
		<div
			class="track"
			role="progressbar"
			aria-labelledby="{uid}-label"
			aria-valuenow={loaded}
			aria-valuemin="0"
			aria-valuemax="100"
		>
			<span class="fill" style:inline-size="{loaded}%"></span>
		</div>
		<div class="slots label">
			<span class="slot"><Icon name="user-round" size={12} />P1 · Ready</span>
			<span class="slot joining"><Icon name="loader" size={12} class="spin" />P2 · Joining</span>
		</div>
	</div>
</InterestCard>

<style>
	.meter {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-block-start: 8px;

		@media (width >= 768px) {
			max-inline-size: 520px;
		}
	}

	.labels {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		letter-spacing: 1.5px;
	}

	.strong {
		color: var(--color-text);
	}

	.track {
		block-size: 8px;
		overflow: hidden;
		border-radius: 3px;
		background: var(--rule);
	}

	.fill {
		display: block;
		block-size: 100%;
		border-radius: 3px;
		background: var(--color-ember);
	}

	.slots {
		display: flex;
		gap: 16px;
		color: var(--color-text-soft);
		font-size: 10px;
		letter-spacing: 1.5px;
	}

	.slot {
		display: inline-flex;
		gap: 8px;
		align-items: center;

		&.joining {
			color: var(--color-ember);
		}
	}

	/* The P2 spinner turns slowly, faster while the card is hovered. Only with
	   motion on. The card is InterestCard's <article>, given the class above. */
	@container style(--motion: full) {
		.fill {
			transition: inline-size 300ms var(--ease);
		}

		.slot :global(.spin) {
			animation: spin 2.4s linear infinite;
		}

		:global(.family:hover) .slot :global(.spin) {
			animation-duration: 0.8s;
		}
	}

	@keyframes spin {
		to {
			rotate: 1turn;
		}
	}
</style>
