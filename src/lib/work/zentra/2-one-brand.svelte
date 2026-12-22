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
		So the design system, Niwa, has a shared core, and the platforms build on it. Marketing and
		print get their own libraries on the same core.
	</p>
	<p>
		Colour, icons and tokens stay the same everywhere. Type scales, back buttons, alerts and
		navigation follow whatever each platform already does.
	</p>
	<p>
		I worked with an outside agency on the brand as its creative director, and made the colour
		palette myself. Niwa means “garden” in Japanese, and its three principles were approachable,
		progressive disclosure and polish.
	</p>
	<h3>What it cost</h3>
	<p>
		Several libraries take more looking after than one, and every new piece raises the same
		question: does it belong in Core?
	</p>
{/snippet}

{#snippet demo()}
	<Niwa />
{/snippet}
