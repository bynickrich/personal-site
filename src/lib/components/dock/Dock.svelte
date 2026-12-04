<script lang="ts">
	import { navigating, page } from '$app/state';

	import DockIcon, { type DockIconName } from '../dock-icons/DockIcon.svelte';
	import DockKey from './DockKey.svelte';
	import { hoverHandlers } from './hover';
	import { pressable } from './pressable';
	import SettingsPopover from './SettingsPopover.svelte';

	interface DockLink {
		href: string;
		label: string;
		icon: DockIconName;
	}

	const links: DockLink[] = [
		{ href: '/', label: 'Home', icon: 'home' },
		{ href: '/work', label: 'Work', icon: 'work' },
		{ href: '/about', label: 'About', icon: 'about' },
		{ href: '/contact', label: 'Contact', icon: 'contact' }
	];

	/* Home matches exactly; section keys stay lit on their child routes. */
	const matches = (href: string, pathname: string): boolean =>
		href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

	/*
	 * The lit key follows the navigation *target*, so it lights on click while the
	 * route loads. aria-current stays on the page actually shown.
	 */
	const target = $derived(navigating.to?.url.pathname ?? page.url.pathname);

	const SETTINGS_ID = 'dock-settings';
	let settingsOpen = $state(false);
	/* The Settings key owns its icon's hover/focus state, like DockKey. */
	let settingsActive = $state(false);
	const settingsHover = hoverHandlers((on) => (settingsActive = on));
</script>

<nav class="dock" aria-label="Primary">
	<div class="module">
		<div class="channel">
			<ul class="keys" role="list">
				{#each links as link (link.href)}
					<li>
						<DockKey
							{...link}
							current={matches(link.href, page.url.pathname)}
							lit={matches(link.href, target)}
						/>
					</li>
				{/each}
			</ul>
			<span class="groove" aria-hidden="true"></span>
			<!-- The Settings Pill on phones; no box from sm up. -->
			<span class="settings">
				<button
					class="keycap"
					type="button"
					popovertarget={SETTINGS_ID}
					aria-expanded={settingsOpen}
					data-open={settingsOpen ? '' : undefined}
					{...settingsHover}
					{@attach pressable}
				>
					<DockIcon icon="settings" active={settingsActive} />
					<span class="visually-hidden">Settings</span>
				</button>
			</span>
		</div>
	</div>
	<SettingsPopover id={SETTINGS_ID} onopenchange={(open) => (settingsOpen = open)} />
</nav>

<style>
	/* Registered so the keycap gradient stops interpolate instead of snapping. The
	   initial values can't be light-dark(), so .keycap sets the themed ones. */
	@property --key-top {
		syntax: '<color>';
		inherits: true;
		initial-value: #34343a;
	}

	@property --key-mid {
		syntax: '<color>';
		inherits: true;
		initial-value: #2c2c31;
	}

	@property --key-bottom {
		syntax: '<color>';
		inherits: true;
		initial-value: #25252a;
	}

	/*
	 * Values from the Pencil "Dock Components" board. Everything sits on the 8px
	 * grid, with 4px half-steps for insets: 48px keys, 4px gaps and padding, a
	 * 288×64 dock.
	 */
	.dock {
		/*
		 * Dock palette, light-dark(light, dark), shared with the Settings popover and
		 * its controls (they're inside .dock, so they inherit these). Dark is the Pencil
		 * board. Light is the Pencil "Dock — Settings Open (Light)" board: a pale body, a warm
		 * recessed channel and a warm ember-tinted press for the lit key.
		 */
		--dock-body: light-dark(#eeebe5, #202024);
		--dock-body-ring: light-dark(#00000012, #ffffff0d);
		--dock-body-shadow: light-dark(#3a2c1f1f, #00000047);
		--dock-recess: light-dark(#d9d4ca, #0e0e10);
		--dock-recess-ring: light-dark(#0000001f, #00000066);
		--dock-recess-shadow: light-dark(#3a2c1f38, #00000080);
		--dock-groove-shade: light-dark(#0000001f, #000000a6);
		--dock-groove-light: light-dark(#ffffff8c, #ffffff12);
		--dock-key-top: light-dark(#f7f5f1, #34343a);
		--dock-key-mid: light-dark(#f3f1ec, #2c2c31);
		--dock-key-bottom: light-dark(#e6e2da, #25252a);
		/*
		 * Raised: an edge and a 1px lip under a soft drop. White caps on a pale recess
		 * need the edge and lip to read; dark caps don't (Pencil's light ring read as
		 * a bright edge there), so those layers are transparent in dark.
		 */
		--dock-key-raised:
			0 0 0 1px light-dark(#3a2c1f1a, transparent), 0 1px 0 light-dark(#3a2c1f29, transparent),
			0 2px 4px light-dark(#3a2c1f2e, #00000052);
		/* Pressed: sunk below the channel tone, with an inner rim in light. */
		--dock-key-sunk:
			inset 0 0 0 1px light-dark(#3a2c1f1a, transparent),
			inset 0 1px 4px light-dark(#5a2a1a47, #00000080);
		--dock-key-lit: light-dark(#b23519, #ffe9df);
		/* Indicator Window glass: two gradient stops, its rim and top highlight. */
		--dock-window-top: light-dark(#0000000d, #ffffff0a);
		--dock-window-bottom: light-dark(#00000006, #ffffff05);
		--dock-window-rim: light-dark(#00000012, #ffffff0d);
		--dock-window-sheen: light-dark(#ffffffb3, #ffffff0f);
		/* The lit key: ember flood, indicator glass and its glow. */
		--dock-active-flood: light-dark(#e0573826, #ff5a3638);
		--dock-active-flood-mid: light-dark(#e057380a, #ff5a3610);
		--dock-active-ind-top: light-dark(#f07a5a, #ffd2c0);
		--dock-active-ind-bottom: light-dark(#c8321a, #ff7a5a);
		--dock-active-glow: light-dark(#e0573859, #ff5a3680);
		/* Phone pills (Pencil "Dock — iOS"): frosted glass with a hairline. */
		--dock-glass: light-dark(#f3f1ecb3, #2a2a2fb3);
		--dock-glass-ring: light-dark(#18181b1f, #ffffff1f);
		--dock-glass-shadow: light-dark(#3a2c1f33, #00000066);
		--dock-open-fill: light-dark(#18181b1a, #ffffff1a);
		/* DockIcon: at rest it takes the key's colour (rest, hover, lit, open);
		   hovered or focused it inks up. */
		--dock-rest: currentColor;
		--dock-ink: var(--color-text);

		position: fixed;
		inset-inline: 0;
		inset-block-end: max(var(--dock-offset), env(safe-area-inset-bottom, 0px));
		z-index: 10;
		/*
		 * Touch, for iOS Safari: rapid taps across keys mustn't double-tap zoom; a
		 * long press holds the key (pressable) rather than raising the link preview
		 * or selecting the hidden labels; and no grey tap flash over the keycaps.
		 * The Settings popover is inside .dock, so it inherits all but touch-action.
		 */
		touch-action: manipulation;
		-webkit-touch-callout: none;
		-webkit-user-select: none;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
		isolation: isolate;
		inline-size: fit-content;
		margin-inline: auto;
	}

	/* Dock Module: the machined body. Strokes are inset rings, inside the box as in Pencil. */
	.module {
		padding: 4px;
		border-radius: 20px;
		background: var(--dock-body);
		box-shadow:
			inset 0 0 0 1px var(--dock-body-ring),
			0 8px 24px var(--dock-body-shadow);

		@media (forced-colors: active) {
			border: 1px solid CanvasText;
		}
	}

	/* Dock Channel: the recessed track the keys sit in. */
	.channel {
		display: flex;
		gap: 4px;
		align-items: center;
		padding: 4px;
		border-radius: 16px;
		background: var(--dock-recess);
		box-shadow:
			inset 0 0 0 1px var(--dock-recess-ring),
			inset 0 1px 4px var(--dock-recess-shadow);
	}

	.keys {
		display: flex;
		gap: 4px;
		margin: 0;
	}

	/* The Settings Pill's box only exists on phones (below). */
	.settings {
		display: contents;
	}

	/*
	 * Phones (Pencil "Dock — iOS"): the machined body drops away and the keys sit
	 * in two frosted pills across the screen, 16px from its edges and 8px apart: a
	 * nav pill that shares out the width and a 52px Settings pill.
	 */
	@media (width < 640px) {
		.dock {
			display: flex;
			gap: 8px;
			inline-size: auto;
			inset-inline: 16px;
			margin-inline: 0;
		}

		.module,
		.channel {
			display: contents;
		}

		.groove {
			display: none;
		}

		.keys,
		.settings {
			display: flex;
			block-size: var(--dock-height);
			padding: 4px;
			border-radius: 26px;
			background: var(--dock-glass);
			box-shadow:
				inset 0 0 0 1px var(--dock-glass-ring),
				0 8px 24px var(--dock-glass-shadow);
			-webkit-backdrop-filter: blur(20px);
			backdrop-filter: blur(20px);

			@media (forced-colors: active) {
				border: 1px solid CanvasText;
			}
		}

		.keys {
			flex: 1;
			gap: 2px;

			li {
				display: flex;
				flex: 1;
			}
		}

		.settings {
			flex: none;
			inline-size: var(--dock-height);
		}
	}

	/* Dock Groove: 12×24, a 1px shadow line beside a 1px highlight line. */
	.groove {
		inline-size: 12px;
		block-size: 24px;
		background: linear-gradient(
			to right,
			transparent 5px,
			var(--dock-groove-shade) 5px 6px,
			var(--dock-groove-light) 6px 7px,
			transparent 7px
		);
	}

	/*
	 * Dock Key: shared by DockKey and the Settings key. Raised by default; lit (the
	 * current route), open (Settings showing) or held, it presses in.
	 */
	.dock :global {
		.keycap {
			--key-top: var(--dock-key-top);
			--key-mid: var(--dock-key-mid);
			--key-bottom: var(--dock-key-bottom);

			position: relative;
			isolation: isolate;
			display: grid;
			place-items: center;
			inline-size: 48px;
			block-size: 48px;
			padding: 0;
			/* No stroke: Pencil's 1px light ring read as a bright edge on the dark caps. */
			border: 0;
			border-radius: 12px;
			background: linear-gradient(var(--key-top), var(--key-mid) 18%, var(--key-bottom));
			box-shadow: var(--dock-key-raised);
			color: var(--color-icon);
			cursor: pointer;
			transition:
				--key-top 120ms ease-out,
				--key-mid 120ms ease-out,
				--key-bottom 120ms ease-out,
				box-shadow 120ms ease-out,
				color 120ms ease-out;

			@media (hover: hover) {
				&:hover {
					--key-top: light-dark(#ffffff, #3a3a40);
					--key-mid: light-dark(#fdfcfa, #313136);
					--key-bottom: light-dark(#f3f0ea, #29292e);
					color: var(--color-text-soft);
				}
			}

			&:focus-visible {
				outline: 2px solid var(--color-focus);
				outline-offset: 2px;
			}

			/* Dock Key / active and / open. */
			&:is([data-lit], [data-open], :active, [data-pressed]) {
				--key-top: light-dark(#e3d3c8, #1a1a1e);
				--key-mid: light-dark(#e8dbd1, #1b1b1f);
				--key-bottom: light-dark(#eee5dd, #202024);
				box-shadow: var(--dock-key-sunk);
				color: var(--color-text);
			}

			/* Lit: the icon warms and picks up a little of the ember glow. */
			&[data-lit] {
				--dock-ink: var(--dock-key-lit);
				color: var(--dock-key-lit);

				svg {
					filter: drop-shadow(0 0 6px light-dark(#e057381f, #ff5a3633));
				}
			}

			/* Forced colours drop the gradient, so draw an outline to keep the key's edge. */
			@media (forced-colors: active) {
				border: 1px solid ButtonText;

				&:is([data-lit], [data-open]) {
					border-width: 2px;
				}
			}
		}
	}

	/*
	 * iOS Dock Key: no cap at rest, just the icon on the glass; lit it sinks into
	 * the same pressed well as the machined key, and open it's a tinted circle.
	 */
	@media (width < 640px) {
		.dock :global(.keycap) {
			inline-size: 100%;
			block-size: 44px;
			border-radius: 22px;
		}

		.dock :global(.keycap:not([data-lit], [data-open], :active, [data-pressed])) {
			--key-top: transparent;
			--key-mid: transparent;
			--key-bottom: transparent;
			box-shadow: none;
		}

		.dock :global(.keycap[data-open]) {
			--key-top: var(--dock-open-fill);
			--key-mid: var(--dock-open-fill);
			--key-bottom: var(--dock-open-fill);
			box-shadow: inset 0 0 0 1px var(--dock-glass-ring);
		}
	}

	/* Key travel, only with motion on: 2px down when held, a spring back on release
	   (Pencil keybed: k 420, ζ 0.78). */
	@container style(--motion: full) {
		.dock :global(.keycap) {
			transition:
				--key-top 120ms ease-out,
				--key-mid 120ms ease-out,
				--key-bottom 120ms ease-out,
				box-shadow 120ms ease-out,
				color 120ms ease-out,
				translate 240ms
					linear(
						0,
						0.046,
						0.154,
						0.29,
						0.431,
						0.564,
						0.68,
						0.776,
						0.853,
						0.911,
						0.953,
						0.982,
						1.001,
						1.012,
						1.018,
						1.02,
						1.019,
						1.017,
						1.015,
						1.012,
						1.009,
						1.007,
						1.005,
						1.003,
						1
					);
		}

		.dock :global(.keycap:is(:active, [data-pressed])) {
			translate: 0 2px;
			transition:
				--key-top 80ms ease-out,
				--key-mid 80ms ease-out,
				--key-bottom 80ms ease-out,
				box-shadow 80ms ease-out,
				color 80ms ease-out,
				translate 80ms ease-out;
		}
	}
</style>
