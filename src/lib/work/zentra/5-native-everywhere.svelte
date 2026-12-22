<script lang="ts" module>
	import Niwa from '../../components/wall/Niwa.svelte';
	import type { Figure } from '../../components/wall/stories';
	import core from '../images/z-core.webp';

	export const title = 'Native everywhere';
	export const line = 'Share the brand, respect each platform.';
	export const tones = { demo: 'ink' } as const;
	export const caption = 'Core sits under everything else';
	export const figures: Figure[] = [
		{
			src: core,
			alt: 'A page from the Niwa docs titled Where does core fit in, with a diagram of Web, iOS, Android, Marketing and Print sitting on top of Core',
			caption: 'From the Niwa docs: every library builds on Core',
			width: 816,
			height: 579,
			size: 'half'
		}
	];
	export { text, demo };
</script>

{#snippet text()}
	<p>
		Leadership wanted Zentra to feel native wherever it ran. The web app should follow the web’s
		conventions. The iOS app should look like Zentra but behave like an iOS app, and Android the
		same, even if that meant a menu button there instead of iOS’s tab bar.
	</p>
	<p>
		So I restructured the design system, Niwa, into libraries that build on each other. Core holds
		what never changes: colour, icons, illustrations and the shared tokens. iOS and Android add
		their own type scales for accessibility, system colours, alerts and navigation. Marketing and
		Print cover email templates, flyers and manuals for residents.
	</p>
	<p>
		Niwa means “garden” in Japanese, and it was written for the whole team, not only designers: a
		writing guide and logos sit next to buttons and iOS layouts. Its three principles were
		approachable (as easy as the consumer apps people already use), progressive disclosure (simple
		for most, with escape hatches for pros) and polish.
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
