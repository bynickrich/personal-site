<script lang="ts" module>
	// Project the five pixels of the site's mark onto a three-by-three isometric grid.
	const pixels = [
		[0, 0],
		[1, 0],
		[0, 1],
		[2, 1],
		[1, 2]
	];
	const point = (u: number, v: number) => `${300 + (u - v) * 72} ${(u + v) * 41.5}`;
	const grid = Array.from({ length: 13 }, (_, i) => (i - 3) / 2)
		.map((i) => `M${point(i, -1.5)}L${point(i, 4.5)}M${point(-1.5, i)}L${point(4.5, i)}`)
		.join('');
	const vents = Array.from({ length: 16 }, (_, i) => `M${i * 5} 0v14`).join('');
	const studs = Array.from({ length: 4 }, (_, i) => [0, 1, 2, 3].map((j) => point(i, j))).flat();
	let assembled = $state(false);
</script>

<script lang="ts">
	const id = $props.id();
</script>

<button
	class={{ assembled }}
	aria-label={assembled ? 'Explode the isometric mark' : 'Assemble the isometric mark'}
	onclick={() => (assembled = !assembled)}
>
	<svg viewBox="0 0 600 556" fill="none" aria-hidden="true">
		<defs>
			<pattern id="{id}-dots" patternUnits="userSpaceOnUse" width="3.5" height="3.5">
				<circle cx="1.5" cy="1.5" r="0.85" fill="#161510" />
			</pattern>
			<linearGradient id="{id}-fade" x2="0" y2="1">
				<stop stop-color="white" stop-opacity="0" /><stop offset=".32" stop-color="white" />
				<stop offset=".72" stop-color="white" /><stop
					offset="1"
					stop-color="white"
					stop-opacity="0"
				/>
			</linearGradient>
			<mask id="{id}-grid"><rect width="600" height="556" fill="url(#{id}-fade)" /></mask>
		</defs>
		<g mask="url(#{id}-grid)">
			<path
				transform="translate(0 170)"
				d={grid}
				stroke="var(--line)"
				stroke-width=".85"
				opacity=".57"
			/>
		</g>
		<g stroke="var(--mute)" stroke-width="1.5">
			<path d="M12 159h18m-9-9v18M570 159h18m-9-9v18M12 408h18m-9-9v18M570 408h18m-9-9v18" />
		</g>
		<!-- Lower casting -->
		<g transform="translate(0 250)">
			<path d="M84 124.5 300 249 516 124.5v36L300 285 84 160.5Z" fill="#a7a298" />
			<path d="M300 249 516 124.5v36L300 285Z" fill="#746f67" />
			<path
				d="M84 124.5 300 249 516 124.5v36L300 285 84 160.5Z"
				fill="url(#{id}-dots)"
				opacity=".35"
			/>
			<path d="M84 124.5 300 0 516 124.5 300 249Z" fill="var(--paper)" />
			<path d="M106 124.5 300 13 494 124.5 300 236Z" stroke="#999388" />
			<path d={vents} transform="matrix(1 -.576 0 1 322 247)" stroke="#191817" stroke-width="2.5" />
			<g transform="matrix(1 .576 0 1 102 144)">
				<rect width="14" height="14" fill="var(--ink)" />
				<path d="M23 3h40M23 11h26" stroke="#37342e" stroke-width="3" />
			</g>
			{#each pixels as [x, y] (x * 3 + y)}
				<path
					transform="translate({point(x, y)})"
					d="m0 12 51 29.5L0 71l-51-29.5Z"
					fill="#c4beb4"
				/>
			{/each}
		</g>
		<g class="guides" stroke="var(--dim)" stroke-dasharray="4 5">
			{#each studs as pos (pos)}<path transform="translate({pos})" d="M0 31V250" />{/each}
		</g>
		<!-- Contact plate -->
		<g class="plate">
			<path d="M84 124.5 300 249 516 124.5v23L300 272 84 147.5Z" fill="#524f48" stroke="#aaa59b" />
			<path d="M300 249 516 124.5v23L300 272Z" fill="#242321" stroke="#aaa59b" />
			<path
				d="M84 124.5 300 0 516 124.5 300 249Z"
				fill="#363430"
				stroke="var(--dim)"
				stroke-width="1.5"
			/>
			<path
				d="M156 83l216 124.5M228 41.5l216 124.5M372 41.5 156 166M444 83 228 207.5"
				stroke="#9b9489"
			/>
			{#each studs as pos (pos)}
				<ellipse transform="translate({pos})" rx="4" ry="2.4" fill="var(--paper)" />
			{/each}
			{#each pixels as [x, y] (x * 3 + y)}
				<g transform="translate({point(x, y)})">
					<path d="M0 7 60 41.5 0 76 -60 41.5Z" fill="var(--ink)" stroke="#645e57" />
					<path d="M-7 41.5H7M0 37v9" stroke="var(--ember)" stroke-width="2" />
				</g>
			{/each}
		</g>
		<g class="keys">
			{#each pixels as [x, y] (x * 3 + y)}
				<g
					transform="translate({point(x, y)})"
					stroke="#1b1916"
					stroke-width="1.5"
					stroke-linejoin="round"
				>
					<path d="M-70 41.5 0 82v64l-70-40.5Z" fill="#e84a0f" />
					<path d="M70 41.5 0 82v64l70-40.5Z" fill="#a42e0b" />
					<path d="M70 41.5 0 82v64l70-40.5Z" fill="url(#{id}-dots)" opacity=".42" />
					<path d="M0 1 70 41.5 0 82 -70 41.5Z" fill="var(--ember)" />
					<path d="M-68 42 0 81 68 42" stroke="#ff915f" />
				</g>
			{/each}
		</g>
	</svg>
	<span class="caption">
		<span>Isometric mark</span>
		<span class="action">
			{assembled ? 'Explode' : 'Assemble'} <span aria-hidden="true">{assembled ? '↗' : '↙'}</span>
		</span>
	</span>
</button>

<style>
	button {
		display: grid;
		grid-template-rows: 1fr auto;
		width: 100%;
		height: 100%;
		cursor: pointer;
	}
	svg {
		width: 100%;
		height: 100%;
		min-height: 0;
	}
	.plate {
		translate: 0 160px;
	}
	.keys {
		translate: 0 28px;
	}
	.assembled .keys {
		translate: 0 163px;
	}
	.assembled .plate {
		translate: 0 227px;
	}
	.assembled .guides {
		opacity: 0;
	}
	.caption {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 2.75rem;
		font:
			clamp(0.75rem, 1.3cqw, 1.125rem) 'Departure Mono',
			monospace;
		color: var(--mute);
	}
	.action {
		color: var(--paper);
	}
	.action span {
		color: var(--ember);
		font-size: 1.35em;
	}
	button:is(:focus-visible, :hover) .action {
		color: var(--ember);
	}
	button:focus-visible {
		outline: 2px solid var(--ember);
		outline-offset: 3px;
	}
	@media (prefers-reduced-motion: no-preference) {
		.keys,
		.plate {
			transition: translate 600ms cubic-bezier(0.2, 0.85, 0.16, 1);
		}
		.guides {
			transition: opacity 400ms;
		}
	}
</style>
