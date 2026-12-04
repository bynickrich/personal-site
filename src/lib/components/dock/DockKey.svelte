<script lang="ts">
	import DockIcon, { type DockIconName } from '../dock-icons/DockIcon.svelte';
	import { hoverHandlers } from './hover';
	import { pressable } from './pressable';

	interface Props {
		href: string;
		label: string;
		icon: DockIconName;
		/** The page currently shown: drives aria-current. */
		current: boolean;
		/** The navigation target: drives the active look, so it reacts on click. */
		lit: boolean;
	}

	let { href, label, icon, current, lit }: Props = $props();

	/* Hover/focus lives here, not in DockIcon, so a pointer sweeping across the
	   dock retargets each icon mid-motion. */
	let active = $state(false);
	/* About waves twice (done by ~1.3s), so a tap holds it long enough to finish. */
	const hover = $derived(
		hoverHandlers((on) => (active = on), { tapHoldMs: icon === 'about' ? 1400 : undefined })
	);
</script>

<a
	class="keycap"
	{href}
	aria-current={current ? 'page' : undefined}
	data-lit={lit ? '' : undefined}
	{...hover}
	{@attach pressable}
>
	<span class="flood" aria-hidden="true"></span>
	<DockIcon {icon} {active} />
	<span class="window" aria-hidden="true"></span>
	<span class="visually-hidden">{label}</span>
</a>

<style>
	/*
	 * Indicator Window (Pencil "Dock Key"): a 10×3 slot 4px above the key's bottom
	 * edge (2px lower than Pencil). Unlit it's a dim glass window; lit, it glows ember and an ember flood
	 * washes up from below the icon. Gradients can't transition, so the lit window
	 * (::after) and the flood are separate layers that fade. When the route changes,
	 * the old key dims as the new one lights. With motion reduced (system setting
	 * or the dock's switch) it changes instantly instead.
	 */
	.window {
		position: absolute;
		inset-block-end: 4px;
		inset-inline-start: calc(50% - 5px);
		inline-size: 10px;
		block-size: 3px;
		border-radius: 1.5px;
		background: linear-gradient(var(--dock-window-top), var(--dock-window-bottom));
		box-shadow:
			inset 0 0 0 1px var(--dock-window-rim),
			inset 0 0.5px 0.5px var(--dock-window-sheen);
		forced-color-adjust: none;

		&::after {
			content: '';
			position: absolute;
			inset: 0;
			border-radius: inherit;
			background: linear-gradient(var(--dock-active-ind-top), var(--dock-active-ind-bottom));
			box-shadow:
				inset 0 0 0 1px #ffffff33,
				inset 0 0.5px 1px #ffffff4d,
				0 0 5px var(--dock-active-glow);
		}
	}

	/* Ember Flood: a radial wash centred low on the key, under the icon. */
	.flood {
		position: absolute;
		inset: 0;
		/* Under the icon, above the key's face (the keycap isolates its stacking). */
		z-index: -1;
		border-radius: 12px;
		background: radial-gradient(
			60% 45% at 50% 88%,
			var(--dock-active-flood),
			var(--dock-active-flood-mid) 45%,
			transparent
		);
		pointer-events: none;
	}

	/*
	 * Phones (Pencil "iOS Dock Key"): no flood and no window at rest; lit, an 8×2.5
	 * ember bar with a soft glow, 4.5px above the key's bottom edge.
	 */
	@media (width < 640px) {
		.flood {
			display: none;
		}

		.window {
			inset-block-end: 4.5px;
			inset-inline-start: calc(50% - 4px);
			inline-size: 8px;
			block-size: 2.5px;
			border-radius: 1.25px;
			background: none;
			box-shadow: none;

			&::after {
				background: var(--dock-active-ind-bottom);
				box-shadow: 0 0 4px var(--dock-active-glow);
			}
		}
	}

	.window::after,
	.flood {
		opacity: 0;
	}

	[data-lit] > .window::after,
	[data-lit] > .flood {
		opacity: 1;
	}

	@container style(--motion: full) {
		.window::after,
		.flood {
			transition: opacity 160ms ease-in;
		}

		[data-lit] > .window::after,
		[data-lit] > .flood {
			/* A beat after the key goes down, so it reads as the key lighting up. */
			transition: opacity 280ms ease-out 60ms;
		}
	}

	@media (forced-colors: active) {
		.flood {
			display: none;
		}

		[data-lit] > .window {
			background: Highlight;
		}
	}
</style>
