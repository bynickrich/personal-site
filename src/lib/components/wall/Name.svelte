<script lang="ts">
	interface Props {
		/** Whatever is one level up: the name on the wall, the section's title on a page. */
		text: string;
		href: string;
		/** Says where it goes, for people who can't see where it sits. */
		label: string;
		/** Its view transition name. */
		as: 'name' | 'landmark';
		/** Shrinks as a page scrolls, so the whole word stays in view. */
		scale?: number;
	}
	let { text, href, label, as, scale }: Props = $props();
</script>

<!-- Always there, always the way back up. -->
<a
	{href}
	data-sveltekit-reset="false"
	aria-label={label}
	style:scale
	style:view-transition-name={as}
>
	{text}
</a>

<style>
	a {
		display: block;
		width: max-content;
		margin-left: -0.05em;
		color: var(--paper);
		font-size: var(--name);
		font-weight: 700;
		letter-spacing: -0.055em;
		line-height: 1;
		text-decoration: none;
		transform-origin: 0 100%;
		white-space: nowrap;
	}
	@media (hover: hover) {
		a:hover {
			color: var(--ember);
		}
	}
	a:focus-visible {
		outline: none;
		color: var(--ember);
	}
</style>
