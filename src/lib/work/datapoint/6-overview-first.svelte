<script lang="ts" module>
	import type { Figure } from '../../components/wall/stories';
	import after from '../images/datapoint-after.webp';
	import polygon from '../images/dp-2-polygon.webp';
	import settings from '../images/dp-2-settings.webp';

	export const title = 'Overview first';
	export const line = 'A quick look and a deep one shouldn’t share a screen.';
	export const figures: Figure[] = [
		{
			src: after,
			alt: 'DataPoint 2.0: search and filters along the top, a map of Alexandria with green and blue station pins, and a list of 28 results on the right',
			caption: 'Version 2.0. Search and filters, the map, and the inspector',
			width: 2880,
			height: 1800
		},
		{
			src: polygon,
			alt: 'A blue shape drawn on the map around a few streets, with traffic signal, crash and bus stop layers switched on, and 3 results',
			caption: 'Draw a shape to narrow the list, and switch on signals, crashes and bus stops',
			width: 1600,
			height: 1000,
			size: 'half'
		},
		{
			src: settings,
			alt: 'The settings menu open in the top bar, listing data, user, station, data sharing and file sharing management',
			caption: 'City staff manage their data, users and sharing from the top bar',
			width: 1600,
			height: 1000,
			size: 'half'
		}
	];
	export { text };
</script>

{#snippet text()}
	<p>
		After testing a few layouts, we split version 2.0 into three parts that never move. Search and
		filters run along the top, so you can find a specific station fast. The map sits in the middle,
		with its own icons for intersections, midblocks, traffic signals, bus stops and crashes. And the
		inspector on the right changes with whatever you do in the other two.
	</p>
	<p>
		With nothing picked, the inspector reports on every station in view. Pick a station and it shows
		that station’s data instead. Most people never need to leave these three parts.
	</p>
	<p>
		When you do want turning movements, peak hours or vehicle types, a station opens into its own
		workspace on top of the map. That made room for the detail without crowding the first view with
		every control.
	</p>
	<h3>What it cost</h3>
	<p>
		The workspace held one station at a time. To compare several, you still had to open more browser
		tabs.
	</p>
{/snippet}
