<script lang="ts" module>
	import Junction from '../../components/wall/Junction.svelte';
	import type { Figure } from '../../components/wall/stories';
	import bikes from '../images/dp-2-bikes.webp';
	import details from '../images/dp-2-intersection-details.webp';
	import pedestrians from '../images/dp-2-pedestrians.webp';
	import trucks from '../images/dp-2-trucks.webp';
	import turning from '../images/dp-2-turning.webp';

	const panel = { width: 828, height: 2400, size: 'quarter' } as const;

	export const title = 'Intersections';
	export const line = 'Every way through a junction, one approach at a time.';
	export const tones = { demo: 'ink' } as const;
	export const caption = 'Pick an approach to see where its traffic goes';
	export const figures: Figure[] = [
		{
			...panel,
			src: turning,
			alt: 'The inspector for one intersection, showing turning movement counts on a cross-shaped diagram',
			caption: 'Turning movements'
		},
		{
			...panel,
			src: trucks,
			alt: 'The same diagram showing the percentage of trucks for each movement',
			caption: 'Truck percentages'
		},
		{
			...panel,
			src: pedestrians,
			alt: 'The same diagram showing pedestrian crossings on each side of the intersection',
			caption: 'Pedestrian volumes'
		},
		{
			...panel,
			src: bikes,
			alt: 'The same diagram showing bike movements in each direction',
			caption: 'Bike movements'
		},
		{
			src: details,
			alt: 'The full intersection workspace: four diagrams, a stacked bar chart of counts during peak hours, and a long table with the peak hour and peak 15 minutes highlighted',
			caption: 'The full workspace, with the peak hour and peak 15 minutes highlighted',
			width: 1600,
			height: 3795,
			peek: true
		}
	];
	export { text, demo };
</script>

{#snippet text()}
	<p>
		An intersection is where most of the questions are. In the inspector, the same cross-shaped
		diagram shows turning movements, truck percentages, pedestrians or bikes for the busiest hour of
		the morning, midday or evening. You switch between them without losing your place.
	</p>
	<p>
		Open the station and its workspace has three tabs. Station details holds the basics, the files
		and every count. Traffic counts holds what planners and engineers use most: pick a date and
		time, see the diagrams for each approach, and read the full count with the peak hour and peak 15
		minutes picked out, so congestion is easy to plan around. The third tab is the capacity planner.
	</p>
	<p>
		The workspace’s top bar has an export button, and a button to open the station in its own tab,
		so you can compare it with another one side by side.
	</p>
{/snippet}

{#snippet demo()}
	<Junction pick />
{/snippet}
