<script lang="ts" module>
	import type { Figure } from '../../components/wall/stories';
	import dashboard from '../images/z-old-dashboard.webp';

	export const title = 'Say it in words';
	export const line = 'People shouldn’t have to learn your icons.';
	export const figures: Figure[] = [
		{
			src: dashboard,
			alt: 'The PureAccess web app before the redesign: a dark blue bar, a narrow rail of unlabelled icons, and dashboard widgets with blue headers',
			caption: 'Where we started: PureAccess, with a rail of unlabelled icons on the left',
			width: 1600,
			height: 827
		}
	];
	export { text };
</script>

{#snippet text()}
	<p>
		PureAccess was built for commercial buildings. It used stock Material components and a stock
		shade of blue, which made it flexible and utilitarian, and easy to get lost in. Zentra’s job was
		to streamline it and guide people through the jobs they do most often.
	</p>
	<p>
		That mattered because of who uses it. Property managers change jobs often, so whoever is using
		it is often new to it. When we studied property staff and watched recordings of them using the
		software, the problems were language and discoverability. People didn’t recognise several of the
		navigation icons, and didn’t know the menu could open.
	</p>
	<p>
		So we rebuilt it one section at a time, starting with the navigation. I simplified it, turned
		the most common actions into labelled buttons, added a switcher for staff and installers who
		look after several properties, and moved the profile controls to a predictable place at the
		bottom, with their own info and settings buttons. Labels take more room, but nobody has to
		decode them.
	</p>
	<h3>Specified, then built</h3>
	<p>
		For each redesigned screen I wrote down every state, the keyboard shortcuts and the tab order,
		so new users could find their way and power users could move fast. We moved to Tailwind for more
		control, and I worked directly with developers to build a polished set of web components.
	</p>
{/snippet}
