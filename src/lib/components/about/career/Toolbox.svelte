<!-- Toolbox: hover lifts one tool, the others dim to 40%. -->
<script lang="ts">
	import { tools } from '../content';
</script>

<div class="toolbox">
	<h3 class="eyebrow">Toolbox</h3>
	<ul class="tools">
		{#each tools as tool (tool)}
			<li>{tool}</li>
		{/each}
	</ul>
	<p class="annotation" aria-hidden="true">↳ hover: tool lifts, others dim to 40%</p>
</div>

<style>
	.toolbox {
		display: flex;
		flex-direction: column;
		gap: 24px;

		@media (width >= 768px) {
			gap: 16px;
		}

		@media (width >= 1024px) {
			flex-direction: row;
			align-items: center;
			gap: 48px;
		}
	}

	.eyebrow {
		/* Pencil's label box is a tool line tall (32px), text at the top. */
		@media (width >= 768px) {
			block-size: 32px;
		}

		@media (width >= 1024px) {
			flex: 0 0 54px;
		}
	}

	.annotation {
		@media (width >= 1024px) {
			flex: 1;
		}
	}

	.tools {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
		font: 400 1.75rem/1.142 var(--font-serif);

		@media (width >= 768px) {
			flex-flow: row wrap;
			gap: 16px 32px;
		}

		@media (width >= 1024px) {
			flex: 0 1 768px;
			column-gap: 40px;
		}

		&:has(li:hover) li:not(:hover) {
			opacity: 0.4;
		}

		li:hover {
			translate: 0 -3px;
		}
	}

	@container style(--motion: full) {
		.tools li {
			transition:
				opacity 200ms var(--ease),
				translate 200ms var(--ease);
		}
	}
</style>
