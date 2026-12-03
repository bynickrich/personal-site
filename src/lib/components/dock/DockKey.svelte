<script lang="ts">
	import { dockIcons, type DockIconName } from './icons';
	import { pressable } from './pressable';

	interface Props {
		href: string;
		label: string;
		icon: DockIconName;
		/** The page currently shown: drives aria-current. */
		current: boolean;
		/** The navigation target: drives the pressed look, so it reacts on click. */
		lit: boolean;
	}

	let { href, label, icon, current, lit }: Props = $props();
</script>

<a
	class="keycap"
	{href}
	aria-current={current ? 'page' : undefined}
	data-lit={lit ? '' : undefined}
	data-dock-key
	{@attach pressable}
>
	<svg viewBox="0 0 20 20" aria-hidden="true"><path d={dockIcons[icon]} /></svg>
	<span class="led" aria-hidden="true"></span>
	<span class="visually-hidden">{label}</span>
	<span class="tip" aria-hidden="true" style:--chars={label.length}>{label}</span>
</a>

<style>
	/*
	 * Per-key LED: used under reduced motion (and before CSS motion applies), where
	 * the lit LED cross-fades between keys instead of travelling (Pencil Dock Spec).
	 */
	.led {
		position: absolute;
		inset-block-start: calc(var(--key) / 2 + 9px);
		inset-inline-start: calc(50% - 2px);
		inline-size: 4px;
		block-size: 4px;
		border-radius: 50%;
		background: var(--color-ember);
		box-shadow: 0 0 6px #ff5a36cc;
		opacity: 0;
		forced-color-adjust: none;
		transition: opacity 120ms linear;

		[data-lit] > & {
			opacity: 1;
		}

		@media (prefers-reduced-motion: no-preference) {
			display: none;
		}
	}
</style>
