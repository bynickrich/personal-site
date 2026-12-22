<script lang="ts">
	import { FEEL, type Feel } from './content';

	interface Props {
		feel: Feel;
		onreplay: () => void;
	}

	let { feel = $bindable(), onreplay }: Props = $props();
	let open = $state(false);

	const DIALS = [
		{ key: 'open', label: 'Tile opens', min: 0, max: 2000, step: 50, unit: 'ms' },
		{ key: 'turn', label: 'Tile turns', min: 0, max: 2000, step: 50, unit: 'ms' },
		{ key: 'hold', label: 'Wait between turns', min: 1000, max: 8000, step: 250, unit: 'ms' },
		{ key: 'tilt', label: 'Press tilt', min: 0, max: 20, step: 1, unit: '°' }
	] as const;
</script>

<div class="tuner">
	<button aria-expanded={open} onclick={() => (open = !open)}>{open ? 'Close' : 'Tune'}</button>
	{#if open}
		<div class="panel">
			{#each DIALS as dial (dial.key)}
				<label>
					<span>{dial.label}<span>{feel[dial.key]}{dial.unit}</span></span>
					<input
						type="range"
						min={dial.min}
						max={dial.max}
						step={dial.step}
						bind:value={feel[dial.key]}
					/>
				</label>
			{/each}
			<label class="check"><input type="checkbox" bind:checked={feel.curl} />Page curl</label>
			<div class="row">
				<button onclick={onreplay}>Replay count</button>
				<button onclick={() => (feel = { ...FEEL })}>Reset</button>
			</div>
		</div>
	{/if}
</div>

<style>
	.tuner {
		position: fixed;
		right: 0.5rem;
		bottom: 0.25rem;
		z-index: 10;
		display: flex;
		flex-direction: column-reverse;
		align-items: flex-end;
		font-size: 0.875rem;
		line-height: 1.25rem;
		view-transition-name: tuner;
	}
	.tuner > button {
		background: var(--ground);
	}
	button {
		padding: 0.375rem 0.625rem;
		color: var(--mute);
		cursor: pointer;
	}
	button:hover {
		color: var(--paper);
	}
	button:focus-visible,
	input:focus-visible {
		outline: 2px solid var(--paper);
	}
	.panel {
		display: grid;
		gap: 0.875rem;
		width: 16rem;
		padding: 1rem;
		background: var(--ink);
		color: var(--dim);
	}
	label > span {
		display: flex;
		justify-content: space-between;
	}
	input[type='range'] {
		width: 100%;
		accent-color: var(--paper);
	}
	.check {
		display: flex;
		gap: 0.5rem;
		accent-color: var(--paper);
	}
	.row {
		display: flex;
		justify-content: space-between;
		margin-inline: -0.625rem;
	}
</style>
