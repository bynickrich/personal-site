<!--
	One "Off the clock" card: letter and icon, title, body, the card's toy
	(children) and its interaction note. Event handlers and a class pass through
	to the <article>, so each card wires its own hover.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import Icon, { type IconName } from '#lib/components/icon/Icon.svelte';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
		letter: string;
		icon: IconName;
		/** The h3's content: Pencil breaks these lines by hand. */
		title: Snippet;
		body: string;
		/** The body's max width from tablet up, in px. */
		bodyWidth?: number;
		/** The card's width on desktop, in px; otherwise it shares the row. */
		basis?: number;
		/** The "↳ hover" note under the toy. */
		note: string;
		children: Snippet;
	}

	let {
		letter,
		icon,
		title,
		body,
		bodyWidth,
		basis,
		note,
		children,
		class: className,
		...rest
	}: Props = $props();
</script>

<article
	{...rest}
	class={['interest', basis && 'sized', className]}
	style:--basis={basis && `${basis}px`}
	style:--body-width={bodyWidth && `${bodyWidth}px`}
>
	<p class="meta"><span class="eyebrow">{letter}</span><Icon name={icon} /></p>
	<h3>{@render title()}</h3>
	<p class="body">{body}</p>
	{@render children()}
	<p class="annotation" aria-hidden="true">{note}</p>
</article>

<style>
	.interest {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 24px;
		min-inline-size: 0;
		padding-block-start: 24px;
		box-shadow: inset 0 1px var(--rule-strong);

		@media (width >= 1024px) {
			&.sized {
				flex: 0 1 var(--basis);
			}
		}
	}

	.meta {
		display: flex;
		gap: 8px;
		align-items: center;
		color: var(--color-icon);
	}

	h3 {
		font-size: 1.875rem;
		line-height: 1.333;
		letter-spacing: -1px;

		@media (width >= 768px) {
			font-size: 2.25rem;
		}
	}

	.body {
		color: var(--color-text-soft);
		font-size: 0.9375rem;
		line-height: 1.6;

		@media (width >= 768px) {
			max-inline-size: var(--body-width, none);
		}
	}
</style>
