<script lang="ts" module>
	import Mark from '../../components/wall/Mark.svelte';

	export const title = 'Zentra';
	export const wide = [
		'cover cover cover role role',
		'cover cover cover role role',
		'cover cover cover what what'
	];
	export const tall = ['cover cover', 'cover cover', 'role role', 'what what'];
	export const tones = { cover: 'paper', role: 'ink' } as const;
	export { cover, role, what };
</script>

{#snippet cover()}
	<div class="mark"><Mark /></div>
{/snippet}

{#snippet role()}
	<p class="huge">Old buildings, new locks</p>
	<p class="lead">
		Allegion, 2022 to 2023. I led interface design and creative direction for a new brand, and built
		its design system across web, iOS and Android.
	</p>
{/snippet}

{#snippet what()}
	<h2>One system, gate to door</h2>
	<p>
		Electronic entry at the gate, ordinary keys at the door. Zentra set out to join them up without
		rewiring the building.
	</p>
{/snippet}

<style>
	.mark {
		height: 100%;
		padding: 6cqmin;
	}
</style>
