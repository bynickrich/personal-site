<script lang="ts" module>
	import type { Figure } from '../../components/wall/stories';
	import Wipe from '../../components/wall/Wipe.svelte';
	import after from '../images/datapoint-after.webp';
	import before from '../images/datapoint-before.jpg';
	import classification from '../images/dp-old-classification.webp';
	import count from '../images/dp-old-count.webp';
	import home from '../images/dp-old-home.webp';
	import imports from '../images/dp-old-import.webp';
	import intersection from '../images/dp-old-intersection.webp';
	import midblock from '../images/dp-old-midblock.webp';

	export const title = 'Where it started';
	export const line = 'The old map showed every station and no way in.';
	export const tones = { demo: 'photo' } as const;
	export const caption = 'Drag to compare the old map with version 2.0';
	export const figures: Figure[] = [
		{
			src: home,
			alt: 'The original DataPoint: a map of Alexandria, Virginia covered in numbered clusters of traffic stations',
			caption: 'The original home screen. Every station in the city, clustered by zoom level',
			width: 1600,
			height: 851
		},
		{
			src: intersection,
			alt: 'A panel on the left of the map showing peak hours and bicycle movements for one intersection',
			caption: 'Picking an intersection opened a summary panel over the map',
			width: 1600,
			height: 851,
			size: 'half'
		},
		{
			src: midblock,
			alt: 'A panel on the left of the map showing average daily traffic for one stretch of road',
			caption: 'A midblock station, with its own set of numbers',
			width: 1600,
			height: 851,
			size: 'half'
		},
		{
			src: count,
			alt: 'Four intersection diagrams for turning movements, trucks, pedestrians and bicycles, above a bar chart',
			caption: '“View All Details” opened the full count in a new browser tab',
			width: 1600,
			height: 851,
			size: 'half'
		},
		{
			src: classification,
			alt: 'A stacked bar chart of vehicle types by hour, above a large table of counts',
			caption: 'Vehicle classification for a midblock, by hour',
			width: 1600,
			height: 1472,
			size: 'half',
			peek: true
		},
		{
			src: imports,
			alt: 'A map dense with red, blue and black markers, with an import table along the bottom',
			caption: 'Importing data, with every layer switched on at once',
			width: 1600,
			height: 851
		}
	];
	export { text, demo };
</script>

{#snippet text()}
	<p>
		The designer who made the first version had left before I joined, so I learned it the way a new
		customer would. You moved around a map and zoomed in until you found the intersection or
		midblock (a stretch of road between intersections) you wanted. Stations close together merged
		into a numbered cluster, and clicking one zoomed you in.
	</p>
	<p>
		Clicking a station opened a panel with its most recent data. For an intersection you picked a
		count and a time of day, and saw a diagram of turning movements, trucks, pedestrians and bikes.
		For anything deeper, “View All Details” opened the full breakdown in a new tab.
	</p>
	<p>
		The information was all there. Getting from a search to a comparison to a proper analysis was
		the hard part.
	</p>
{/snippet}

{#snippet demo(live: boolean)}
	<Wipe {before} {after} {live} label="Compare the original DataPoint map with version 2.0" />
{/snippet}
