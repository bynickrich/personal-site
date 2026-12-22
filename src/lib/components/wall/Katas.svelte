<script lang="ts">
	import { kataComponent } from '#lib/katas/index.js';

	import { DONE, KATAS, KATA_TONES, TOTAL } from './content';
	import Tile from './Tile.svelte';

	let {
		link,
		live,
		paused,
		beat,
		tilt
	}: {
		link: (id: string) => string;
		live: boolean;
		paused: boolean;
		beat: number;
		tilt: number;
	} = $props();
</script>

<div class="katas">
	<div class="intro" data-turn="intro">
		<p>
			One Svelte exercise at a time. <a href={link('learning')} data-sveltekit-reset="false">
				How I learn →
			</a>
		</p>
		<span>{DONE} / {TOTAL}</span>
	</div>
	<div class="shelf" data-stack>
		{#each KATAS as kata (kata.id)}
			{const Live = $derived(kataComponent(kata.id))}
			{const n = $derived(kata.number)}
			{#snippet preview()}
				{#if n === 3}
					<div class="units">20°C<br />68°F</div>
				{:else if n === 4}
					<div class="list"><b>Helmet</b><b>Shield</b></div>
				{:else}
					<div class="palette" aria-hidden="true"><i></i><i></i><i></i></div>
				{/if}
			{/snippet}
			<Tile
				area="k{n}"
				tone={KATA_TONES[n]}
				href={link(kata.id)}
				label={kata.name}
				{tilt}
				busy={!!Live}
				back={n === 3 || n === 4 || n === 5 ? preview : undefined}
				turned={(beat + (n - 3) * 2) % 6 >= 3}
			>
				{#if Live}
					<Live {live} {paused} />
				{:else}
					<div class="number" aria-hidden="true" style:--digits={String(n).length}>{n}</div>
				{/if}
			</Tile>
		{/each}
	</div>
</div>

<style>
	.katas {
		height: 100%;
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		gap: 3cqh;
	}
	.intro {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		color: var(--dim);
		font-size: clamp(1rem, 2cqw, 1.65rem);
		line-height: 1.3;
		letter-spacing: -0.025em;
	}
	a {
		color: var(--paper);
		font-weight: 650;
		text-decoration: none;
		white-space: nowrap;
	}
	a:is(:hover, :focus-visible) {
		color: var(--ember);
	}
	span {
		color: var(--ember);
		font:
			clamp(0.875rem, 2cqw, 1.375rem) 'Departure Mono',
			monospace;
		white-space: nowrap;
	}
	.shelf {
		display: grid;
		gap: var(--gutter);
		grid-template:
			'k1 k2 k3 k4 k4' minmax(0, 1fr)
			'k5 k6 k9 k9 k10' minmax(0, 1fr)
			'k7 k8 k9 k9 k11' minmax(0, 1fr);
		grid-template-columns: repeat(5, minmax(0, 1fr));
	}
	.number {
		font-family: 'Departure Mono', monospace;
		font-size: min(134cqh, 145cqw / var(--digits));
		line-height: 0.7;
		letter-spacing: -0.055em;
		margin-left: -0.055em;
	}
	.units,
	.list {
		font-family: 'Departure Mono', monospace;
		font-size: min(40cqh, 32cqw);
		line-height: 1.15;
	}
	.list {
		font-size: min(38cqh, 15cqw);
		color: var(--dim);
	}
	.list b {
		display: flex;
		align-items: center;
		gap: 0.5em;
		font-weight: 400;
	}
	.list b::before {
		content: '';
		width: 0.75em;
		aspect-ratio: 1;
		border: 0.08em solid currentColor;
	}
	.list b:first-child::before {
		background: var(--ember);
		border-color: var(--ember);
	}
	.palette {
		display: flex;
		height: 100%;
		gap: 4cqw;
		align-items: center;
	}
	i {
		width: 28%;
		aspect-ratio: 1;
		background: var(--paper);
	}
	i:nth-child(2) {
		background: var(--face);
	}
	i:nth-child(3) {
		background: var(--ink);
	}
	@container (width < 40rem) {
		.intro {
			font-size: 0.9375rem;
		}
		.shelf {
			grid-template:
				'k1 k2'
				'k3 k4'
				'k5 k6'
				'k7 k8'
				'k9 k9'
				'k9 k9'
				'k10 k11';
			grid-template-columns: repeat(2, minmax(0, 1fr));

			grid-template-rows: repeat(7, minmax(7.25rem, 1fr));
			overflow-y: auto;
			scroll-padding: 5px;
			scrollbar-width: thin;
			scrollbar-color: var(--line) transparent;
			padding: 5px;
			margin: -5px;
		}
	}
</style>
