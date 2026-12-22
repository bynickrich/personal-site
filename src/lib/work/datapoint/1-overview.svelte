<script lang="ts" module>
	import after from '../images/datapoint-after.webp';
	import pin from '../images/datapoint-pin.webp';

	export const title = 'DataPoint';
	export const wide = [
		'cover cover cover cover cover cover',
		'cover cover cover cover cover cover',
		'cover cover cover cover cover cover',
		'role role role pin waiting waiting'
	];
	export const tall = ['cover cover', 'cover cover', 'role role', 'pin waiting'];
	export const tones = { cover: 'photo', pin: 'next', waiting: 'ink', role: 'paper' } as const;
	export { cover, role, pinned as pin, waiting };
</script>

{#snippet cover()}
	<img
		class="cover"
		src={after}
		alt="DataPoint 2.0: a city map with traffic stations pinned on it, and a list of results beside it"
	/>
{/snippet}

{#snippet role()}
	<p class="huge">I was the only designer</p>
	<p class="lead">
		Quality Counts, 2021 to 2022. I led the product, brand and interface design, built Cardinal, its
		design system, and worked with a contracted development team as the company set up its first
		software team.
	</p>
{/snippet}

{#snippet pinned()}
	<img class="pin" src={pin} alt="" />
{/snippet}

{#snippet waiting()}
	<h2>About 30 customers waiting</h2>
	<p>Lined up to start, last time I spoke to the team.</p>
{/snippet}

<style>
	.cover {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 0 0;
	}
	.pin {
		position: absolute;
		inset: 6%;
		width: 88%;
		height: 88%;
		object-fit: contain;
	}
</style>
