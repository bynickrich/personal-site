<!--
	A numbered section's header: eyebrow and heading beside a short intro from lg.
	Career's heading is 752px with a 64px gap; Off the clock's ("wide") is 792px
	with 24px.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		eyebrow: string;
		/** The heading's id, for the section's aria-labelledby. */
		id: string;
		/** The h2's content: Pencil breaks these lines by hand. */
		title: Snippet;
		intro: string;
		wide?: boolean;
	}

	let { eyebrow, id, title, intro, wide = false }: Props = $props();
</script>

<header class={['section-header', wide && 'wide']}>
	<div class="heading">
		<p class="eyebrow">{eyebrow}</p>
		<h2 {id}>{@render title()}</h2>
	</div>
	<p class="intro">{intro}</p>
</header>

<style>
	.section-header {
		display: flex;
		flex-direction: column;
		gap: 24px;

		@media (width >= 1024px) {
			flex-direction: row;
			align-items: end;
			gap: 64px;

			&.wide {
				gap: 24px;
			}
		}
	}

	.heading {
		display: flex;
		flex-direction: column;
		gap: 24px;

		@media (width >= 1024px) {
			flex: 0 1 752px;

			.wide & {
				flex-basis: 792px;
			}
		}
	}

	h2 {
		font-size: 2.5rem;
		line-height: 1;
		letter-spacing: -1px;

		@media (width >= 768px) {
			font-size: 3.5rem;
			letter-spacing: -1.5px;
		}

		@media (width >= 1024px) {
			font-size: 4rem;
		}
	}

	.intro {
		flex: 1;
		color: var(--color-text-soft);
		line-height: 1.5;
	}
</style>
