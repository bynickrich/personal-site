<!-- Life Log: a few facts dressed as commits. -->
<script lang="ts">
	import { commits } from '../content';
</script>

<div class="log">
	<div class="header label">
		<span>&gt; git log --author=nick --oneline</span>
		<span class="quiet">HEAD → life/main</span>
	</div>
	<ol class="commits">
		{#each commits as commit (commit.hash)}
			<li class="commit">
				<span class="hash">{commit.hash}</span>
				<span class="type">{commit.type}</span>
				<span class="message">{commit.message}</span>
				<span class="quiet">{commit.age}</span>
			</li>
		{/each}
	</ol>
</div>

<style>
	.log {
		padding-block: 24px 8px;
		box-shadow:
			inset 0 1px var(--rule),
			inset 0 -1px var(--rule);
	}

	.header {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-block-end: 16px;

		@media (width >= 640px) {
			flex-direction: row;
			justify-content: space-between;
		}
	}

	/* Real text, so muted rather than --color-text-faint (decorative only, below
	   4.5:1). */
	.quiet {
		color: var(--color-text-muted);
	}

	.commits {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Phones stack each commit; tablet 64 / 96 columns, desktop 156 / 156. Pencil's
	   phone frame centres the short fields, which reads as a slip: they stay left. */
	.commit {
		display: grid;
		gap: 8px;
		padding-block: 16px;
		box-shadow: inset 0 1px var(--rule);
		color: var(--color-text-muted);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1px;

		@media (width >= 768px) {
			grid-template-columns: 64px 96px minmax(0, 1fr) auto;
			align-items: center;
			gap: 24px;
			padding-block: 8px;
		}

		@media (width >= 1024px) {
			grid-template-columns: 156px 156px minmax(0, 1fr) auto;
			gap: 48px;
		}
	}

	.hash {
		color: var(--color-ember);
	}

	.message {
		color: var(--color-text);
		font: 400 15px/24px var(--font-sans);
		letter-spacing: 0;
	}
</style>
