<!-- D — Shield meter (shield.svelte.ts): hover drains and refills, click respawns. -->
<script lang="ts">
	import { onMount } from 'svelte';

	import Icon from '#lib/components/icon/Icon.svelte';

	import { shieldStats } from '../content';
	import InterestCard from './InterestCard.svelte';
	import { SEGMENTS, Shield } from './shield.svelte';

	const segmentIds = Array.from({ length: SEGMENTS }, (_, i) => i);

	const shield = new Shield();

	onMount(() => () => shield.dispose());

	const status = $derived(
		shield.countdown !== null
			? 'Shields · Down'
			: shield.full
				? 'Shields · Full'
				: 'Shields · Recharging'
	);
</script>

<InterestCard
	letter="D"
	icon="shield"
	bodyWidth={440}
	body="Couch co-op on Legendary since the LAN-party days. Still the gold standard for game feel."
	note="↳ hover: segments drain then refill left→right · click: 3-2-1 respawn count"
>
	{#snippet title()}Respawning<br /> in three…{/snippet}

	<div class="meter">
		<button
			type="button"
			class="trigger"
			onpointerenter={() => shield.drain()}
			onclick={() => shield.respawn()}
		>
			<span class="labels label">
				<span class="strong">{status}</span>
				<span class="ember">Respawn 00:0{shield.countdown ?? 3}</span>
			</span>
			<span class="segments" aria-hidden="true">
				{#each segmentIds as id (id)}
					<span class={shield.segment(id)}></span>
				{/each}
			</span>
		</button>
		<span class="visually-hidden" role="status">
			{shield.countdown !== null ? `Respawning in ${shield.countdown}` : ''}
		</span>
		<ul class="stats label">
			{#each shieldStats as stat (stat.label)}
				<li><Icon name={stat.icon} size={12} />{stat.label}</li>
			{/each}
		</ul>
	</div>
</InterestCard>

<style>
	.meter {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-block-start: 8px;
	}

	.trigger {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		text-align: start;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 4px;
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

	.ember {
		color: var(--color-ember);
	}

	.segments {
		display: flex;
		gap: 4px;

		span {
			flex: 1;
			block-size: 8px;
			border-radius: 1px;
			background: var(--rule);
		}

		.full {
			background: var(--color-text-soft);
		}

		.charging {
			background: var(--color-ember);
		}
	}

	.stats {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 10px;
		letter-spacing: 1.5px;

		@media (width >= 768px) {
			flex-flow: row wrap;
			gap: 8px 24px;
		}

		li {
			display: inline-flex;
			gap: 8px;
			align-items: center;
			white-space: nowrap;
		}

		:global(svg) {
			color: var(--color-icon);
		}
	}

	@container style(--motion: full) {
		.segments span {
			transition: background-color 80ms linear;
		}
	}
</style>
