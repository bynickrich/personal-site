<script lang="ts" module>
	import Junction from '../../components/wall/Junction.svelte';

	export const title = 'Overview first';
	export const line = 'A quick look and a deep one shouldn’t share a screen.';
	export const tones = { demo: 'ink' } as const;
	export const caption = 'Every way through a junction, one approach at a time';
	export { text, demo };
</script>

{#snippet text()}
	<p>
		Version 2.0 has three parts that never move: search and filters, the map, and an inspector that
		changes with what you pick. With nothing picked, the inspector reports on every station in view.
		Most people never need to leave them.
	</p>
	<p>
		When you do want turning movements, peak hours or vehicle types, a station opens into its own
		workspace. That made room for the detail without crowding the first view with every control.
	</p>
	<p>
		Every view also has a way out. Engineers who wanted to crunch the numbers themselves could
		export the data and take it into Excel.
	</p>
	<h3>What it cost</h3>
	<p>
		The workspace held one station at a time. To compare several, you still had to open more browser
		tabs.
	</p>
{/snippet}

{#snippet demo()}
	<Junction pick />
{/snippet}
