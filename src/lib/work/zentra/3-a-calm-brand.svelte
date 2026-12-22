<script lang="ts" module>
	import type { Figure } from '../../components/wall/stories';
	import icons from '../images/z-brand-app-icons.webp';
	import elements from '../images/z-brand-elements.webp';
	import logo from '../images/z-brand-logo.webp';
	import palette from '../images/z-brand-palette.webp';

	const page = { width: 1600, height: 900 } as const;

	export const title = 'A calm brand';
	export const line = 'Simpler, smarter and more secure, and never a worry.';
	export const figures: Figure[] = [
		{
			...page,
			src: palette,
			alt: 'The colour palette page: primary greens and charcoal, secondary lime and teal, and neutral tones, each in the brand’s leaf shape with its values',
			caption: 'The colour palette I built, from the brand book'
		},
		{
			...page,
			src: elements,
			alt: 'The brand elements page: the Zentra logo, the Outfit typeface, the leaf-shaped brand shape, zen garden line patterns and a set of outline icons',
			caption: 'Type, brand shape, garden lines and icons',
			size: 'third'
		},
		{
			...page,
			src: logo,
			alt: 'The logo page: the Zentra wordmark with its clear space, and versions for light and dark backgrounds',
			caption: 'The logo and its colour versions',
			size: 'third'
		},
		{
			...page,
			src: icons,
			alt: 'Three Zentra app icons in white, mint and teal, beside a phone home screen',
			caption: 'App icons, a colour for each product line',
			size: 'third'
		}
	];
	export { text };
</script>

{#snippet text()}
	<p>
		Marketing and leadership worked with a branding agency on the name and the identity, and I acted
		as creative director, steering the work toward what the team wanted Zentra to be. The theme was
		peace and calm: take the frustration out of sharing access to a building. Green set Zentra apart
		from everyone else in access control.
	</p>
	<p>
		My part of the brand book was the colour palette, refining the logo concept, and the mission
		statement and focus. I built the palette by experimenting with Google’s Material You tools, then
		simplified the output until the whole team could use it. The type scale followed Tailwind’s, the
		agency picked Outfit as the typeface, and I carried their zen garden lines through the product
		for a bit of character.
	</p>
	<p>
		Working that closely with marketing gave the product a clear direction: soft, approachable and
		easy to use, which set Zentra apart from the utilitarian software it was competing with.
	</p>
{/snippet}
