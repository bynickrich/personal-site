<script lang="ts" module>
	import Niwa from '../../components/wall/Niwa.svelte';

	export const title = 'Native everywhere';
	export const line = 'Share the brand, respect each platform.';
	export const tones = { demo: 'ink' } as const;
	export const caption = 'Core sits under everything else';
	export { text, demo };
</script>

{#snippet text()}
	<p>
		Zentra had to feel like itself on web, iOS and Android, and still feel like it belonged on each.
		So the design system, Niwa, has a shared core, and the platforms build on it.
	</p>
	<p>
		Colour, icons and tokens stay the same everywhere. Navigation, type, controls and alerts follow
		whatever each platform already does.
	</p>
	<h3>What it cost</h3>
	<p>
		Several libraries take more looking after than one. The team had to keep deciding what belonged
		in Core and what didn’t.
	</p>
{/snippet}

{#snippet demo()}
	<Niwa />
{/snippet}
