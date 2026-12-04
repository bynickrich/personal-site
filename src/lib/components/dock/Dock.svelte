<script lang="ts">
	import { navigating, page } from '$app/state';

	import DockKey from './DockKey.svelte';
	import { grain } from './grain';
	import { keyIcons, type KeyIconName } from './icons';
	import { pressable } from './pressable';
	import SettingsPopover from './SettingsPopover.svelte';

	interface DockLink {
		href: string;
		label: string;
		icon: KeyIconName;
	}

	const links: DockLink[] = [
		{ href: '/', label: 'Home', icon: 'home' },
		{ href: '/work', label: 'Work', icon: 'work' },
		{ href: '/about', label: 'About', icon: 'person' },
		{ href: '/contact', label: 'Contact', icon: 'mail' }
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
</script>

<nav class="dock" aria-label="Primary" {@attach grain}>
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
			<button
				class="keycap"
				type="button"
				popovertarget={SETTINGS_ID}
				aria-expanded={settingsOpen}
				data-open={settingsOpen ? '' : undefined}
				{@attach pressable}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d={keyIcons.settings} /></svg>
				<span class="visually-hidden">Settings</span>
				<span class="tip" aria-hidden="true" style:--chars={8}>Settings</span>
			</button>
		</div>
	</div>
	<SettingsPopover id={SETTINGS_ID} onopenchange={(open) => (settingsOpen = open)} />
</nav>

<style>
	/* Registered so the keycap gradient stops interpolate instead of snapping. */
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

	/* 0 → 1 once the pointer has rested on the channel; drives the tooltip delays. */
	@property --warm {
		syntax: '<number>';
		inherits: true;
		initial-value: 0;
	}

	/*
	 * Values from the Pencil "Dock Components" board. Everything sits on the 8px
	 * grid, with 4px half-steps for insets: 48px keys, 4px gaps and padding, a
	 * 288×64 dock.
	 */
	.dock {
		/* A dark, machined object on either theme: page tokens inside resolve dark. */
		color-scheme: dark;
		position: fixed;
		inset-inline: 0;
		inset-block-end: max(var(--dock-offset), env(safe-area-inset-bottom, 0px));
		z-index: 10;
		isolation: isolate;
		inline-size: fit-content;
		margin-inline: auto;
	}

	/* Grain (grain.ts) is the top layer of every surface, blended with overlay. */
	.module,
	.channel,
	.dock :global(.keycap) {
		background-blend-mode: overlay, normal;
	}

	/* Dock Module: the machined body. Strokes are inset rings, inside the box as in Pencil. */
	.module {
		padding: 4px;
		border-radius: 20px;
		background:
			var(--grain, none) 0 0 / var(--grain-size, 128px),
			#202024;
		box-shadow:
			inset 0 0 0 1px #ffffff0d,
			0 8px 24px #00000047;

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
		background:
			var(--grain, none) 0 0 / var(--grain-size, 128px),
			#0e0e10;
		box-shadow:
			inset 0 0 0 1px #00000066,
			inset 0 1px 4px #00000080;
		transition: --warm 0s 300ms;

		@media (hover: hover) {
			&:hover {
				--warm: 1;
				transition: --warm 0s 400ms;
			}
		}
	}

	.keys {
		display: flex;
		gap: 4px;
		margin: 0;
	}

	/* Dock Groove: 12×24, a 1px shadow line beside a 1px highlight line. */
	.groove {
		inline-size: 12px;
		block-size: 24px;
		background: linear-gradient(
			to right,
			transparent 5px,
			#000000a6 5px 6px,
			#ffffff12 6px 7px,
			transparent 7px
		);
	}

	/*
	 * Dock Key: shared by DockKey and the Settings key. Raised by default; lit (the
	 * current route), open (Settings showing) or held, it presses in.
	 */
	.dock :global {
		.keycap {
			position: relative;
			display: grid;
			place-items: center;
			inline-size: 48px;
			block-size: 48px;
			padding: 0;
			/* No stroke: Pencil's 1px light ring read as a bright edge on the dark caps. */
			border: 0;
			border-radius: 12px;
			background:
				var(--grain, none) 0 0 / var(--grain-size, 128px),
				linear-gradient(var(--key-top), var(--key-mid) 18%, var(--key-bottom));
			box-shadow: 0 2px 4px #00000052;
			color: var(--color-icon);
			cursor: pointer;
			-webkit-tap-highlight-color: transparent;
			transition:
				--key-top 120ms ease-out,
				--key-mid 120ms ease-out,
				--key-bottom 120ms ease-out,
				box-shadow 120ms ease-out,
				color 120ms ease-out;

			svg {
				inline-size: 24px;
				block-size: 24px;
				fill: currentColor;
			}

			@media (hover: hover) {
				&:hover {
					--key-top: #3a3a40;
					--key-mid: #313136;
					--key-bottom: #29292e;
					color: var(--color-text-soft);
				}
			}

			&:focus-visible {
				outline: 2px solid var(--color-focus);
				outline-offset: 2px;
			}

			/* Dock Key / active and / open. */
			&:is([data-lit], [data-open], :active, [data-pressed]) {
				--key-top: #1a1a1e;
				--key-mid: #1b1b1f;
				--key-bottom: #202024;
				box-shadow: inset 0 1px 4px #00000080;
				color: var(--color-text);
			}

			/* Lit: the icon warms and picks up a little of the ember glow. */
			&[data-lit] {
				color: #ffe9df;

				svg {
					filter: drop-shadow(0 0 6px #ff5a3633);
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

		/* While Settings is open its tooltip would sit on the popover. */
		.keycap[data-open] > .tip {
			display: none;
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

	/*
	 * Tooltip: shared by every key. Visual only (aria-hidden); the key's own name is
	 * what assistive tech reads. 24px tall, 8px above the dock. Shows after the
	 * pointer rests 400ms on the channel, then instantly while moving between keys,
	 * and immediately on keyboard focus.
	 */
	.dock :global(.tip) {
		position: absolute;
		/* 100% + the 8px from key to dock edge + 8px of air. */
		inset-block-end: calc(100% + 16px);
		inset-inline-start: 50%;
		padding: 4px 8px;
		border-radius: 8px;
		background: var(--color-text);
		color: var(--color-bg);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 0.02em;
		white-space: nowrap;
		box-shadow: 0 8px 16px #00000066;
		pointer-events: none;
		opacity: 0;
		translate: -50% 0;
		transition: opacity 80ms ease-in;
	}

	@media (hover: hover) {
		.dock :global(.keycap:hover > .tip) {
			opacity: var(--warm);
			transition: opacity 120ms ease-out;
		}
	}

	.dock :global(.keycap:focus-visible > .tip) {
		opacity: 1;
		transition: opacity 120ms ease-out;
	}

	/* With motion on: the label rises 4px and types in, one step per character. */
	@container style(--motion: full) {
		.dock :global(.tip) {
			translate: -50% 4px;
			clip-path: inset(-12px 100% -12px -12px);
			transition:
				opacity 80ms ease-in,
				translate 80ms ease-in,
				clip-path 0s 80ms;
		}

		@media (hover: hover) {
			.dock :global(.keycap:hover > .tip) {
				translate: -50% calc((1 - var(--warm)) * 4px);
				clip-path: inset(-12px calc((1 - var(--warm)) * 100% - var(--warm) * 12px) -12px -12px);
				transition:
					opacity 120ms ease-out,
					translate 120ms ease-out,
					clip-path calc(var(--chars) * 24ms) steps(var(--chars), jump-start);
			}
		}

		.dock :global(.keycap:focus-visible > .tip) {
			translate: -50% 0;
			clip-path: inset(-12px);
			transition:
				opacity 120ms ease-out,
				translate 120ms ease-out,
				clip-path calc(var(--chars) * 24ms) steps(var(--chars), jump-start);
		}
	}
</style>
