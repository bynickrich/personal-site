<!-- 03 — Off the clock: four interest cards in two rows, then the sign-off. -->
<script lang="ts">
	import Icon from '#lib/components/icon/Icon.svelte';

	import SectionHeader from '../SectionHeader.svelte';
	import FamilyCard from './FamilyCard.svelte';
	import KeycapsCard from './KeycapsCard.svelte';
	import LapCard from './LapCard.svelte';
	import ShieldCard from './ShieldCard.svelte';
</script>

<section class="offclock" aria-labelledby="offclock-title">
	<SectionHeader
		wide
		eyebrow="03 — Off the clock"
		id="offclock-title"
		intro="Four things that keep me curious when the laptop's closed — each one quietly shaping how I think about systems, feedback and feel."
	>
		{#snippet title()}What fills the<br /> other hours.{/snippet}
	</SectionHeader>

	<div class="row">
		<FamilyCard />
		<LapCard />
	</div>

	<div class="row stepped">
		<KeycapsCard />
		<ShieldCard />
	</div>

	<footer class="signoff">
		<p>That's the human behind the systems.</p>
		<a class="contact label" href="mailto:hello@bynickrich.com">
			Say hello — hello@bynickrich.com
			<Icon name="arrow-up-right" />
		</a>
	</footer>
</section>

<style>
	.offclock {
		display: flex;
		flex-direction: column;
		gap: 40px;
		padding-block: 40px 48px;

		@media (width >= 768px) {
			padding-block: 48px 64px;
		}

		@media (width >= 1024px) {
			gap: 48px;
			padding-block: 56px 64px;
		}
	}

	.row {
		display: flex;
		flex-direction: column;
		gap: 48px;
		padding-block-start: 16px;

		@media (width >= 768px) {
			gap: 40px;
			padding-block-start: 24px;
		}

		@media (width >= 1024px) {
			flex-direction: row;
			gap: 64px;
		}
	}

	/* Row two sits flush on tablet and steps in 104px on desktop. */
	.stepped {
		@media (width >= 768px) {
			padding-block-start: 0;
		}

		@media (width >= 1024px) {
			padding: 24px 0 0 104px;
		}
	}

	/* Sign-off: stacked until desktop, then the line (792) with the link beside it. */
	.signoff {
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding-block-start: 48px;
		box-shadow: inset 0 1px var(--rule-strong);

		@media (width >= 768px) {
			gap: 32px;
		}

		@media (width >= 1024px) {
			flex-direction: row;
			align-items: end;
			gap: 24px;
		}

		p {
			font: italic 400 2rem/1.25 var(--font-serif);
			letter-spacing: -1px;

			@media (width >= 768px) {
				font-size: 2.5rem;
				line-height: 1.2;
			}

			@media (width >= 1024px) {
				flex: 0 1 792px;
			}
		}
	}

	.contact {
		display: inline-flex;
		flex: none;
		gap: 8px;
		align-items: center;
		align-self: start;
		padding-block-end: 8px;
		box-shadow: inset 0 -1px var(--color-ember);
		color: var(--color-text);
		letter-spacing: 1.5px;
		text-decoration: none;

		@media (width >= 1024px) {
			align-self: end;
		}

		:global(svg) {
			color: var(--color-ember);
		}

		&:hover :global(svg) {
			translate: 2px -2px;
		}

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 4px;
		}
	}

	@container style(--motion: full) {
		.contact :global(svg) {
			transition: translate 200ms var(--ease);
		}
	}
</style>
