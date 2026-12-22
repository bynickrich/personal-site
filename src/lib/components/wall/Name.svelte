<script lang="ts">
	interface Props {
		/** The name on the wall. */
		text: string;
		href: string;
		/** Says where it goes, for people who can't see where it sits. */
		label: string;
	}
	let { text, href, label }: Props = $props();
</script>

<!-- Always there, always the way back up. -->
<a {href} data-sveltekit-reset="false" aria-label={label}>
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
