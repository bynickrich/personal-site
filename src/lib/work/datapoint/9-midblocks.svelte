<script lang="ts" module>
	import type { Figure } from '../../components/wall/stories';
	import classification from '../images/dp-2-midblock-classification.webp';
	import menu from '../images/dp-2-midblock-menu.webp';
	import single from '../images/dp-2-midblock-single.webp';
	import years from '../images/dp-2-midblock-years.webp';

	export const title = 'Midblocks';
	export const line = 'Two directions, and the detail to tell vehicles apart.';
	export const figures: Figure[] = [
		{
			src: single,
			alt: 'The inspector for a midblock station with one year of data: average daily traffic, truck percentage, K and D factors and peak hour',
			caption: 'One year of data',
			width: 828,
			height: 1780,
			size: 'third'
		},
		{
			src: years,
			alt: 'The same inspector with three years side by side and a line chart of average daily traffic',
			caption: 'Several years, with a chart of the trend',
			width: 828,
			height: 2440,
			size: 'third'
		},
		{
			src: menu,
			alt: 'The inspector’s menu open, offering view all details, import, export and edit station details',
			caption: 'Import, export and editing live in one menu',
			width: 828,
			height: 2440,
			size: 'third'
		},
		{
			src: classification,
			alt: 'The midblock workspace: a stacked bar chart of the 13 federal vehicle classes by hour, and a table of the counts',
			caption: 'Vehicle classification, by hour and by direction',
			width: 1304,
			height: 2155,
			peek: true
		}
	];
	export { text };
</script>

{#snippet text()}
	<p>
		A midblock is simpler than an intersection: traffic only goes two ways, north and south or east
		and west. So it gets two tabs instead of three. The first matches the intersection’s station
		details and files.
	</p>
	<p>
		The second breaks the count down further, with charts and filters that show what kinds of
		vehicles are passing, from motorcycles to trucks with six or more axles, in either direction or
		both.
	</p>
	<p>
		In the inspector, the summary grows with the data. One year is a simple table. Several years
		line up side by side, with a chart of how daily traffic has changed.
	</p>
{/snippet}
