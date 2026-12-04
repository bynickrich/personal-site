<script lang="ts">
	import stack from '#lib/assets/hero-stack.svg';

	/*
	 * Pencil "Hero F8": the stack's labels, top to bottom. `y` is the centre of each
	 * label row in the art's coordinates (the leader lines sit on it).
	 */
	const layers = [
		{ index: '04', name: 'Product', y: 112 },
		{ index: '03', name: 'Patterns', y: 240 },
		{ index: '02', name: 'Components', y: 368 },
		{ index: '01', name: 'Tokens', y: 496 }
	];

	const facts = [
		{ key: 'Currently', value: 'Catalyst 2.0 — PMI + Infinity' },
		{ key: 'Systems', value: '4 design systems shipped' },
		{ key: 'Stack', value: 'React · Radix · Tailwind' },
		{ key: 'Previously', value: 'Amazon · Thermo Fisher · Allegion' }
	];
</script>

<section class="hero" aria-labelledby="hero-title">
	<div class="statement">
		<p class="eyebrow">Design engineer · 10 years</p>
		<!-- Pencil's line breaks: three lines from sm, four on phones. -->
		<h1 id="hero-title">
			I design<br />interfaces,<br class="phone" /> then<br class="wide" /> ship<br class="phone" /> them
			in code.
		</h1>
		<p class="intro">
			Ten years of product design, now in React. Four design systems shipped, most recently Catalyst
			2.0 at PMI.
		</p>
	</div>

	<div class="stack">
		<img src={stack} alt="" width="560" height="696" fetchpriority="high" />
		<ol class="layers" aria-label="System layers" reversed>
			{#each layers as layer (layer.index)}
				<li style:--y={layer.y}>
					<span class="index">{layer.index}</span>
					{layer.name}
				</li>
			{/each}
		</ol>
	</div>

	<dl class="facts">
		{#each facts as fact (fact.key)}
			<div class="fact">
				<dt>{fact.key}</dt>
				<dd>{fact.value}</dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	/*
	 * Pencil "Hero F8 — Systems, All The Way Down" (desktop 1440, tablet 768,
	 * mobile 390). The hero sits on the page grid: statement and stack side by side
	 * from lg, stacked below it, with the facts table across the bottom.
	 */
	.hero {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		grid-template-rows: auto auto auto;
		column-gap: inherit;
		/* Starts 24px under the wordmark (48 / 56 / 48px down) on every size. */
		margin-block-start: 24px;

		@media (width >= 1024px) {
			grid-template-rows: auto auto;
			margin-block-start: 48px;
		}
	}

	.statement {
		display: flex;
		flex-direction: column;
		gap: 16px;
		grid-column: 1 / -1;
		grid-row: 1;
		/* The eyebrow lands where About's does (Pencil: 96 / 136 / 120px down). */
		padding-block-start: 24px;

		@media (width >= 768px) {
			gap: 24px;
			padding-block-start: 56px;
		}

		@media (width >= 1024px) {
			grid-column: 1 / 7;
			padding-block-start: 24px;
		}
	}

	.eyebrow {
		color: var(--color-ember);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}

	/* 48px on phones, 72px on tablets, then 72→88px across desktop widths, set
	   tight as in Pencil (46/68/80px leading). */
	h1 {
		font-size: 3rem;
		line-height: 0.958;
		letter-spacing: -0.026em;

		@media (width >= 768px) {
			font-size: 4.5rem;
			line-height: 0.944;
			letter-spacing: -0.028em;
		}

		@media (width >= 1024px) {
			font-size: clamp(4.5rem, 2.04rem + 3.85vw, 5.5rem);
			line-height: 0.909;
		}

		/* A line still wraps if it can't fit. */
		.wide {
			display: none;
		}

		@media (width >= 640px) {
			.phone {
				display: none;
			}

			.wide {
				display: inline;
			}
		}
	}

	.intro {
		max-inline-size: 520px;
		color: var(--color-text-soft);
		font-size: 1rem;
		line-height: 1.5;

		@media (width >= 1024px) {
			max-inline-size: 456px;
		}
	}

	/*
	 * Iso Design System: the art is 560×696 at desktop, 0.75× on tablets and 0.5×
	 * on phones. Everything inside is sized in cqi (1cqi = 5.6 art px), so the
	 * labels track the art at any size while their text stays 10px.
	 */
	.stack {
		position: relative;
		container-type: inline-size;
		grid-column: 1 / -1;
		grid-row: 2;
		justify-self: center;
		inline-size: min(100%, 280px);
		/* Pencil nudges the art left on phones to make room for the labels. */
		margin-block-start: 32px;
		margin-inline-end: 26px;

		@media (width >= 640px) {
			inline-size: min(100%, 420px);
			margin-inline-end: 0;
		}

		@media (width >= 1024px) {
			grid-column: 7 / -1;
			grid-row: 1;
			justify-self: end;
			inline-size: min(100%, 560px);
			margin-block-start: 0;
		}

		img {
			display: block;
			inline-size: 100%;
			block-size: auto;
			/* The art's last 80px (shadow) runs under the facts table, as in Pencil. */
			margin-block-end: -14.286cqi;
		}
	}

	.layers {
		position: absolute;
		inset: 0;
		margin: 0;
		padding: 0;
		list-style: none;

		li {
			position: absolute;
			inset-block-start: calc(var(--y) / 5.6 * 1cqi);
			/* The leader starts at x 1181.2 of the 1440 frame; the art starts at 768. */
			inset-inline-start: 73.786cqi;
			display: flex;
			gap: 8px;
			align-items: center;
			translate: 0 -50%;
			color: var(--color-text-soft);
			font: 400 10px/16px var(--font-mono);
			letter-spacing: 1.5px;
			text-transform: uppercase;
			white-space: nowrap;

			/* Leader: 34.8 art px, then an 8px gap (a flex gap) before the index. */
			&::before {
				content: '';
				inline-size: 6.214cqi;
				block-size: 1px;
				margin-inline-end: calc(1.429cqi - 8px);
				background: light-dark(#18181b33, #ffffff33);
			}

			/* The top layer is the one that ships: ember, like the lit dock key. */
			&:first-child {
				color: var(--color-text);

				.index {
					color: var(--color-ember);
				}

				&::before {
					background: var(--color-ember);
				}
			}
		}

		.index {
			color: var(--color-text-muted);
			letter-spacing: 0;
		}
	}

	/* Systems Table: one column on phones, 2×2 on tablets, four across from lg. */
	.facts {
		position: relative;
		display: grid;
		grid-column: 1 / -1;
		grid-row: 3;
		grid-template-columns: minmax(0, 1fr);
		margin-block: 24px 0;
		border-block-start: 1px solid color-mix(in srgb, var(--color-text) 40%, transparent);

		@media (width >= 640px) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		@media (width >= 1024px) {
			grid-row: 2;
			grid-template-columns: subgrid;
			column-gap: inherit;
			margin-block-start: 0;
		}
	}

	.fact {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-block: 16px;

		& + & {
			border-block-start: 1px solid light-dark(#18181b14, #ffffff14);
		}

		@media (width >= 640px) {
			/* Row 2 gets the divider; no column gap, so it runs unbroken across. */
			& + & {
				border-block-start: 0;
			}

			&:nth-child(odd) {
				padding-inline-end: 16px;
			}

			&:nth-child(n + 3) {
				border-block-start: 1px solid light-dark(#18181b14, #ffffff14);
			}
		}

		@media (width >= 1024px) {
			grid-column: span 3;
			padding-block-end: 0;

			&:nth-child(n) {
				padding-inline-end: 0;
				border-block-start: 0;
			}
		}
	}

	dt {
		color: var(--color-text-muted);
		font: 400 10px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}

	.fact:first-child dt {
		color: var(--color-ember);
	}

	dd {
		margin: 0;
		font-size: 0.875rem;
		line-height: 24px;
	}
</style>
