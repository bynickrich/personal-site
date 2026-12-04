<!-- 01 — Intro: the headline, portrait and Life Log. -->
<script lang="ts">
	import LifeLog from './LifeLog.svelte';
	import Portrait from './Portrait.svelte';
	import SwapWord from './SwapWord.svelte';
</script>

<section class="intro" aria-labelledby="about-title">
	<!-- Pencil sets two spaces either side of the dot. -->
	<p class="eyebrow">01 — About &nbsp;·&nbsp; Nick Richardson</p>

	<div class="row">
		<div class="copy">
			<h1 id="about-title">
				Half <SwapWord word="designer" after="," /> half <SwapWord word="engineer" after="," /> fully
				obsessed with the seam between them.
			</h1>
			<p class="lede">
				I'm a design engineer at PMI, where I lead Catalyst 2.0 — the multi-brand design system
				behind PMI and Infinity. I sketch in Pencil, ship in React and Svelte, and care a lot about
				the forty milliseconds between a click and a response.
			</p>
			<p class="note label" aria-hidden="true">
				<span class="tick"></span>Hover: “designer” / “engineer” swap serif ↔ mono
			</p>
		</div>

		<Portrait />
	</div>

	<LifeLog />
</section>

<style>
	/* Measured from the wordmark (layout), which ends 48 / 56 / 48px down: the
	   eyebrow lands at 96 / 136 / 120px, as in Pencil. */
	.intro {
		display: flex;
		flex-direction: column;
		gap: 32px;
		padding-block: 48px 40px;

		@media (width >= 768px) {
			gap: 40px;
			padding-block: 80px 48px;
		}

		@media (width >= 1024px) {
			gap: 48px;
			padding-block: 72px 56px;
		}
	}

	.eyebrow {
		letter-spacing: 1px;
	}

	.row {
		display: grid;
		gap: 24px;

		@media (width >= 768px) {
			gap: 40px;
		}

		@media (width >= 1024px) {
			grid-template-columns: minmax(0, 752fr) minmax(0, 384fr);
			gap: 64px;
		}
	}

	.copy {
		display: flex;
		flex-direction: column;
		gap: 32px;
	}

	h1 {
		font-size: 2.75rem;
		line-height: 1.09;
		letter-spacing: -1px;

		@media (width >= 768px) {
			font-size: 4rem;
			line-height: 1;
		}

		@media (width >= 1024px) {
			font-size: 5rem;
		}
	}

	.lede {
		color: var(--color-text-soft);
		font-size: 1rem;
		line-height: 1.5;

		@media (width >= 768px) {
			font-size: 1.125rem;
			line-height: 1.78;
		}

		@media (width >= 1024px) {
			max-inline-size: 620px;
		}
	}

	/* Headline Annotation: an ember tick, then the note (wraps at 300px on phones). */
	.note {
		display: flex;
		gap: 8px;
		align-items: start;
		max-inline-size: 324px;
		font-size: 10px;

		@media (width >= 768px) {
			align-items: center;
			max-inline-size: none;
		}
	}

	.tick {
		flex: none;
		inline-size: 16px;
		block-size: 1px;
		background: var(--color-ember);
	}
</style>
