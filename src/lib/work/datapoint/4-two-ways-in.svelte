<script lang="ts" module>
	export const title = 'Two ways in';
	export const line = 'New engineers needed a place to start. Veterans needed every input.';
	export { text };
</script>

{#snippet text()}
	<p>
		The capacity planner shows whether an intersection is below, near or over capacity. I gave it a
		basic mode for newer engineers and an advanced one with control over every part of the formula.
		The formula came from engineers at Kittelson and is based on the Highway Capacity Manual.
	</p>
	<p>
		I also built Cardinal, a shared design system, so new ideas didn’t each start from nothing. The
		team used it to explore counting traffic with computer vision instead of road tubes.
	</p>
{/snippet}
