<script lang="ts" module>
	export const title = 'How it went';
	export const line = 'It shipped, with a line of customers behind it.';
	export { text };
</script>

{#snippet text()}
	<p>
		The team released DataPoint 2.0, the capacity planner and Cardinal. About 30 customers were
		waiting to start when I last spoke to them. That tells you people wanted it. It doesn’t tell you
		how well it worked for them, and we didn’t measure that.
	</p>
	<h3>What I’d do next</h3>
	<p>
		Build tools to check and clean old data before it’s imported. Try one shared DataPoint instead
		of a separate site for each city. And test putting stations side by side.
	</p>
{/snippet}
