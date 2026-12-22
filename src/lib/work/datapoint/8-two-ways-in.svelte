<script lang="ts" module>
	export const title = 'Two ways in';
	export const line = 'New engineers needed a place to start. Veterans needed every input.';
	export { text };
</script>

{#snippet text()}
	<p>
		The capacity planner shows whether an intersection is below, near or over capacity. Its formula
		came from engineers at Kittelson and is based on the Highway Capacity Manual, the reference
		traffic engineers use for this.
	</p>
	<p>
		That formula has a lot of inputs. So I gave the planner a basic mode for newer engineers and an
		advanced mode with control over every part of the formula.
	</p>
	<h3>Cardinal</h3>
	<p>
		Underneath all of this is Cardinal, the design system I built for DataPoint. I worked on it in
		two directions: zoomed in on each element of the interface, and zoomed out to how those elements
		came together on a screen. Because the team could build from it instead of from nothing, they
		could try new ideas quickly. One was counting traffic with computer vision instead of the rubber
		tubes you see laid across roads.
	</p>
{/snippet}
