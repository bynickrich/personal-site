<script lang="ts" module>
	const LIBRARIES = [
		{ name: 'Core', holds: 'Colour, icons, illustrations and shared tokens' },
		{ name: 'iOS', holds: 'iOS type, system colours, alerts and navigation' },
		{ name: 'Android', holds: 'Android type, floating actions and system navigation' },
		{ name: 'Marketing', holds: 'Digital assets and email templates' },
		{ name: 'Print', holds: 'Manuals and resident materials' }
	] as const;
</script>

<div class="niwa">
	<h2>Niwa, one system in five libraries</h2>
	<ul role="list">
		{#each LIBRARIES as { name, holds } (name)}
			<li><b>{name}</b><span>{holds}</span></li>
		{/each}
	</ul>
</div>

<style>
	.niwa {
		display: flex;
		height: 100%;
		flex-direction: column;
		gap: 1rem;
	}
	ul {
		display: flex;
		min-height: 0;
		flex: 1;
		flex-direction: column;
		padding: 0;
	}
	li {
		display: grid;
		flex: 1;
		align-content: center;
		border-top: 1px solid var(--line);
		line-height: 1.25rem;
	}
	/* Core sits under everything else, so it's the one that stands out. */
	li:first-child {
		margin-inline: calc(var(--pad) * -1);
		padding-inline: var(--pad);
		border: 0;
		background: var(--ember);
		color: var(--ink);
	}
	li span {
		display: none;
		color: var(--dim);
	}
	li:first-child span {
		color: inherit;
	}
	@container (min-width: 22rem) and (min-height: 18rem) {
		li {
			grid-template-columns: 7rem 1fr;
		}
		li span {
			display: block;
		}
	}
	@container (max-height: 12rem) {
		ul {
			flex-direction: row;
			align-items: end;
			gap: 0.5rem;
		}
		li,
		li:first-child {
			margin: 0;
			padding: 0.25rem 0.375rem;
			border: 0;
			font-size: 0.75rem;
		}
	}
</style>
