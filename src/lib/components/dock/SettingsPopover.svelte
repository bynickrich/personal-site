<script lang="ts">
	import { dockSound } from './dock-sound.svelte';
	import { settings } from './settings.svelte';
	import Switch from './Switch.svelte';
	import ThemeControl from './ThemeControl.svelte';

	interface Props {
		id: string;
		/** Tells the Settings key whether to show its "open" state. */
		onopenchange: (open: boolean) => void;
	}

	let { id, onopenchange }: Props = $props();

	$effect(() => settings.sync());
	$effect(() => dockSound.sync());

	const setReduceMotion = (reduce: boolean): void => {
		settings.setReduceMotion(reduce);
		dockSound.click();
	};
</script>

<!--
	Settings Popover: popover="auto" gives the top layer, light dismiss, Esc and
	focus return to the Settings key without any script.
-->
<div
	{id}
	class="popover"
	popover="auto"
	role="dialog"
	aria-labelledby="{id}-title"
	ontoggle={(event) => onopenchange(event.newState === 'open')}
>
	<p class="title" id="{id}-title">Settings</p>
	<Switch
		label="Sound"
		icon="sound"
		checked={dockSound.enabled}
		onchange={(on) => dockSound.setEnabled(on)}
	/>
	<Switch
		label="Reduce motion"
		icon="motion"
		checked={settings.reduceMotion}
		onchange={setReduceMotion}
	/>
	<div class="groove" aria-hidden="true"></div>
	<ThemeControl />
</div>

<style>
	/*
	 * 288px wide like the dock, 8px above it: the dock's bottom offset + its
	 * height + the gap. The dock is fixed and centred, so no anchor positioning needed.
	 */
	.popover {
		--popover-gap: 8px;

		inset: auto 0
			calc(
				max(var(--dock-offset), env(safe-area-inset-bottom, 0px)) + var(--dock-height) +
					var(--popover-gap)
			);
		inline-size: 288px;
		margin: 0 auto;
		padding: 8px;
		border: 0;
		border-radius: 20px;
		background: var(--dock-body);
		box-shadow:
			inset 0 0 0 1px var(--dock-body-ring),
			0 12px 32px var(--dock-body-shadow);
		color: var(--color-text);
		overflow: visible;
		/* touch-action doesn't inherit from .dock (see Dock.svelte). */
		touch-action: manipulation;

		/* Closed (and exit) state. Fade only by default; the rise is added below
		   when motion is on (animate-to-from-top-layer guidance). */
		opacity: 0;
		transition-property: opacity, translate, display, overlay;
		transition-duration: 160ms;
		transition-timing-function: ease-in;
		transition-behavior: allow-discrete;

		&:popover-open {
			opacity: 1;
			transition-duration: 200ms;
			transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);

			@starting-style {
				opacity: 0;
			}
		}

		@media (forced-colors: active) {
			border: 1px solid CanvasText;
		}

		/* Phones (Pencil "Settings Popover — iOS"): frosted glass like the dock
		   pills, as wide as the dock, 12px above it, with rounder corners and
		   rows inset 14px. */
		@media (width < 640px) {
			--popover-gap: 12px;
			--popover-inset: 14px;
			--theme-control-radius: 20px;

			inset-inline: 16px;
			inline-size: auto;
			padding: 10px;
			border-radius: 28px;
			background: var(--dock-glass);
			box-shadow:
				inset 0 0 0 1px var(--dock-glass-ring),
				0 12px 32px var(--dock-glass-shadow);
			-webkit-backdrop-filter: blur(24px);
			backdrop-filter: blur(24px);
		}
	}

	/* The popover is in the top layer, above the page grain (global.css), so it
	   lays the same grain over itself and everything in it. */
	.popover::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: var(--grain, none) 0 0 / var(--grain-size, 128px);
		mix-blend-mode: overlay;
		pointer-events: none;

		@media (forced-colors: active) {
			display: none;
		}
	}

	@container style(--motion: full) {
		.popover {
			translate: 0 8px;

			&:popover-open {
				translate: 0 0;

				@starting-style {
					translate: 0 8px;
				}
			}
		}
	}

	/* Popover Header: 32px, mono caps. */
	.title {
		display: flex;
		align-items: center;
		block-size: 32px;
		padding-inline: var(--popover-inset, 12px);
		color: var(--color-text-muted);
		font: 400 10px/16px var(--font-mono);
		letter-spacing: 0.15em;
		text-transform: uppercase;
	}

	/* Popover Groove: a 1px shadow line over a 1px highlight, in a 16px band. */
	.groove {
		block-size: 16px;
		margin-inline: var(--popover-inset, 12px);
		background: linear-gradient(
			transparent 7px,
			var(--dock-groove-shade) 7px 8px,
			var(--dock-groove-light) 8px 9px,
			transparent 9px
		);
	}
</style>
