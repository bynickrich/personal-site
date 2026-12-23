<script lang="ts">
	import { count } from './state.svelte';

	// The scale sweeps three quarters of a circle, with the last mark at 99.
	const angle = (n: number) => (n / count.max) * 270 - 135;
	const divisions = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, count.max];
</script>

<svg viewBox="-220 -220 440 440" aria-hidden="true" fill="none" stroke="currentColor">
	<!-- Print registration and fine divisions. The two dashed scales are each a single stroke. -->
	<g opacity="0.56">
		<path d="M-214 -120v241M214 -120v241" stroke-dasharray="1 4" stroke-width="6" />
		<path d="M-210 -100v201M210 -100v201" stroke-dasharray="1 24" stroke-width="14" />
		<circle r="202" stroke-dasharray="1 5" stroke-width="2" />
		<circle r="188" />
		<circle r="116" />
	</g>
	<path
		d="M-122 122a172.53 172.53 0 1 1 244 0"
		pathLength={count.max}
		stroke-dasharray="0.13 0.87"
		stroke-dashoffset="0.065"
		stroke-width="9"
		opacity="0.8"
	/>
	{#each divisions as n (n)}
		<g transform="rotate({angle(n)})">
			<path d="M0 -159v-21" stroke-width="2" />
			<text
				class={{ minor: n !== 0 && n !== 50 && n !== count.max }}
				transform={Math.abs(angle(n)) > 90 ? 'rotate(180 0 -141)' : undefined}
				y="-141"
				dominant-baseline="central"
				text-anchor="middle"
				fill="currentColor"
				stroke="none"
			>
				{n}
			</text>
		</g>
	{/each}
	<path d="M-110 -24a113 113 0 0 0 72 130M110 24a113 113 0 0 0 -72 -130" stroke-width="2" />
	<path d="M171.5 64a183 183 0 0 1 -42.1 65.4" stroke="var(--ember)" stroke-width="5" />
	<path
		class="pointer"
		d="M0 26V-126M0 -153V-166"
		stroke="var(--ember)"
		stroke-width="2.5"
		style:transform="rotate({angle(count.value)}deg)"
	/>
	<circle r="10" fill="currentColor" />
	<circle r="4" fill="var(--ember)" stroke="none" />
	<text class="unit" y="149" text-anchor="middle" fill="var(--ember)" stroke="none">STEP ±1</text>
</svg>

<style>
	svg {
		width: 100%;
		height: 100%;
		font-size: 15px;
		font-weight: 600;
	}
	.unit {
		font-family: 'Departure Mono', monospace;
		font-size: 11px;
		font-weight: 400;
		letter-spacing: 0.1em;
	}
	@container (max-width: 12rem) {
		.minor,
		.unit {
			display: none;
		}
		svg {
			font-size: 25px;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.pointer {
			transition: transform 200ms cubic-bezier(0.23, 0.75, 0.29, 1);
		}
	}
</style>
