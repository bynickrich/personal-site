<script lang="ts" module>
	import Wipe from '../../components/wall/Wipe.svelte';
	import after from '../images/datapoint-after.webp';
	import before from '../images/datapoint-before.jpg';

	export const title = 'Everything at once';
	export const line = 'The old map showed every station and no way in.';
	export const tones = { demo: 'photo' } as const;
	export const caption = 'Drag to compare the old map with version 2.0';
	export { text, demo };
</script>

{#snippet text()}
	<p>
		DataPoint let cities look up their traffic counts. It had started as an experiment, and Quality
		Counts wanted to turn it into the first production software it had ever made.
	</p>
	<p>
		Engineers needed enough detail to study an intersection. Residents wanted to check the traffic
		on their own street. The information was there, but getting from a search to a comparison to a
		proper analysis was hard to follow.
	</p>
	<p>
		I didn’t know traffic planning, so I spent the first month learning it. I audited the product,
		talked with the Quality Counts team and contacted cities that had already seen a demo.
	</p>
	<p>
		Most of the planners and engineers worked in Windows desktop apps that still looked like Windows
		XP. The word we kept hearing was “modern”. So the goal became a tool that felt native to the
		web, not a desktop app squeezed into a browser.
	</p>
{/snippet}

{#snippet demo(live: boolean)}
	<Wipe {before} {after} {live} label="Compare the original DataPoint map with version 2.0" />
{/snippet}
