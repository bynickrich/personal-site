<!--
	Hover: the word swaps serif ↔ mono. Both copies share one grid cell and only
	cross-fade, so the line never reflows; fit-mono.ts sizes the mono copy to the
	serif word's width (0.5em until it runs).
-->
<script lang="ts">
	import { fitMono } from './fit-mono';

	interface Props {
		word: string;
		/** Punctuation kept on the word's line (nowrap). */
		after?: string;
	}

	let { word, after = '' }: Props = $props();
</script>

<span class="swap-word"
	><span class="swap" {@attach fitMono}
		><span class="serif">{word}</span><span class="mono" aria-hidden="true">{word}</span></span
	>{after}</span
>

<style>
	.swap-word {
		white-space: nowrap;
	}

	.swap {
		display: inline-grid;
		align-items: baseline;
		justify-items: start;

		> * {
			grid-area: 1 / 1;
		}

		&:hover {
			.serif {
				opacity: 0;
			}

			.mono {
				opacity: 1;
			}
		}
	}

	.mono {
		font-family: var(--font-mono);
		font-size: 0.5em;
		letter-spacing: 0;
		white-space: nowrap;
		opacity: 0;
	}

	@container style(--motion: full) {
		.swap > * {
			transition: opacity 160ms var(--ease);
		}
	}
</style>
