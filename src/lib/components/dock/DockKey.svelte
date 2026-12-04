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
			background: linear-gradient(#ffd2c0, #ff7a5a);
			box-shadow:
				inset 0 0 0 1px #ffffff33,
				inset 0 0.5px 1px #ffffff4d,
				0 0 5px #ff5a3680;
		}
	}

	/* Ember Flood: a radial wash centred low on the key, under the icon. */
	.flood {
		position: absolute;
		inset: 0;
		/* Under the icon, above the key's face (the keycap isolates its stacking). */
		z-index: -1;
		border-radius: 12px;
		background: radial-gradient(60% 45% at 50% 88%, #ff5a3638, #ff5a3610 45%, #ff5a3600);
		pointer-events: none;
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
