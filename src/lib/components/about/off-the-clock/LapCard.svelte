<!-- B — Lights out: hover replays the lap and flashes each sector as it passes. -->
<script lang="ts">
	import { onMount } from 'svelte';

	import { sectors } from '../content';
	import InterestCard from './InterestCard.svelte';
	import { FLASH_MS, formatLap, LapReplay, SECTOR_TIMES } from './lap-replay.svelte';

	const rows = sectors.map((sector, i) => ({ ...sector, time: SECTOR_TIMES[i]?.toFixed(3) }));

	const lap = new LapReplay();

	onMount(() => () => lap.dispose());

	/* Touch has no hover, and iOS fires pointerleave right after the tap: let a
	   tap's replay run to the end rather than cancel it at once. */
	const leave = (event: PointerEvent): void => {
		if (event.pointerType !== 'touch') lap.stop();
	};
</script>

<InterestCard
	letter="B"
	icon="flag"
	body="Card-carrying Max Verstappen fan. Press ⇧ + 1 anywhere on this site and the Wilhelmus starts playing — full volume, no apologies. Simply lovely."
	note="↳ hover: sectors flash purple→green as a lap replays"
	onpointerenter={() => lap.run()}
	onpointerleave={leave}
>
	{#snippet title()}Lights out<br /> and away.{/snippet}

	<dl class="lap" style:--flash="{FLASH_MS}ms">
		<div class="lap-row">
			<dt class="label">Lap 52/57</dt>
			<dd class="lap-time">
				<span class="visually-hidden">1:18.734</span>
				<span aria-hidden="true">{formatLap(lap.clock)}</span>
			</dd>
		</div>
		{#each rows as sector, i (sector.name)}
			<div
				class={[
					'sector',
					lap.replaying && i < lap.done && 'flash',
					lap.replaying && i >= lap.done && 'pending'
				]}
			>
				<dt class="label">{sector.name}</dt>
				<dd>
					<span>{sector.time}</span>
					<span class={['delta', sector.gain && 'gain']}>{sector.delta}</span>
				</dd>
			</div>
		{/each}
	</dl>
</InterestCard>

<style>
	.lap {
		margin: 0;
		padding-block-start: 8px;
	}

	dd {
		margin: 0;
	}

	dt {
		letter-spacing: 1.5px;
	}

	.lap-row {
		display: flex;
		align-items: end;
		justify-content: space-between;
		padding-block-end: 16px;
		box-shadow: inset 0 -1px var(--rule-strong);
	}

	.lap-time {
		font: 400 32px/40px var(--font-mono);
		font-variant-numeric: tabular-nums;
		letter-spacing: -1px;
	}

	.sector {
		display: flex;
		justify-content: space-between;
		padding-block: 8px;
		box-shadow: inset 0 -1px var(--rule-soft);

		dd {
			display: flex;
			gap: 24px;
			font: 400 13px/16px var(--font-mono);
			letter-spacing: 0.5px;
		}

		/* Replay (lap-replay.svelte.ts): sectors still to run sit dim; each one
		   flashes purple (fastest overall), then green (personal best) as the
		   clock passes it, and settles back. */
		&.pending dd {
			opacity: 0.35;
		}

		&.flash dd span {
			animation: sector-flash var(--flash) steps(1, end) both;
		}
	}

	/* Gained on the reference lap: ember, like the lit dock key. */
	.delta {
		color: var(--color-text-muted);

		&.gain {
			color: var(--color-ember);
		}
	}

	@keyframes sector-flash {
		0% {
			color: light-dark(#6d28d9, #c084fc);
		}

		45% {
			color: light-dark(#166534, #4ade80);
		}
	}
</style>
