<script lang="ts">
	import { navigating, page } from '$app/state';
	import type { Attachment } from 'svelte/attachments';

	import DockKey from './DockKey.svelte';
	import DockLight from './DockLight.svelte';
	import { grain } from './grain';
	import type { DockIconName } from './icons';
	import SoundKey from './SoundKey.svelte';
	import ThemeSwitch from './ThemeSwitch.svelte';

	interface DockLink {
		href: string;
		label: string;
		icon: DockIconName;
	}

	const links: DockLink[] = [
		{ href: '/', label: 'Home', icon: 'home' },
		{ href: '/work', label: 'Work', icon: 'layers' },
		{ href: '/about', label: 'About', icon: 'person' },
		{ href: '/contact', label: 'Contact', icon: 'mail' }
	];

	/* Home matches exactly; section keys stay lit on their child routes. */
	const matches = (href: string, pathname: string): boolean =>
		href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

	/*
	 * The lit key follows the navigation *target*, so the LED travels on click while
	 * the route loads. aria-current stays on the page actually shown.
	 */
	const target = $derived(navigating.to?.url.pathname ?? page.url.pathname);
	const litIndex = $derived(links.findIndex((link) => matches(link.href, target)));

	/* Key centres relative to the dock centre, for the ember glow to drift toward. */
	let keyOffsets = $state<number[]>([]);
	const glowShift = $derived(litIndex >= 0 ? (keyOffsets[litIndex] ?? 0) * 0.4 : 0);

	const measureKeys: Attachment<HTMLElement> = (dock) => {
		const measure = (): void => {
			const box = dock.getBoundingClientRect();
			const middle = box.left + box.width / 2;
			keyOffsets = [...dock.querySelectorAll<HTMLElement>('[data-dock-key]')].map((key) => {
				const rect = key.getBoundingClientRect();
				return rect.left + rect.width / 2 - middle;
			});
		};
		const observer = new ResizeObserver(measure);
		observer.observe(dock);
		return () => observer.disconnect();
	};
</script>

<nav
	class="dock"
	aria-label="Primary"
	style:--led-index={litIndex}
	style:--led-on={litIndex >= 0 ? 1 : 0}
	style:--glow-shift="{glowShift}px"
	{@attach grain}
	{@attach measureKeys}
>
	<DockLight />
	<div class="module">
		<div class="channel">
			<ul class="keys" role="list">
				{#each links as link, index (link.href)}
					<li>
						<DockKey
							{...link}
							current={matches(link.href, page.url.pathname)}
							lit={index === litIndex}
						/>
					</li>
				{/each}
			</ul>
			<span class="groove" aria-hidden="true"></span>
			<ThemeSwitch />
			<SoundKey />
		</div>
	</div>
</nav>

<style>
	/* Registered so gradient stops interpolate instead of snapping. */
	@property --dock-key-top {
		syntax: '<color>';
		inherits: true;
		initial-value: #323237;
	}

	@property --dock-key-bottom {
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

	/* Values from the Pencil "Dock" component. Kept here: nothing else uses them. */
	.dock {
		--dock-surface: #202024;
		--dock-channel: #0e0e10;
		--dock-track: #0b0b0d;
		--dock-key-top: #323237;
		--dock-key-bottom: #25252a;
		--key: 44px;
		--dock-space: 6px;

		position: fixed;
		inset-inline: 0;
		inset-block-end: max(24px, env(safe-area-inset-bottom, 0px));
		z-index: 10;
		isolation: isolate;
		inline-size: fit-content;
		margin-inline: auto;

		/* Fits a 320px viewport; 38px keys stay above WCAG 2.5.8's 24px minimum. */
		@media (width < 360px) {
			--key: 38px;
			--dock-space: 4px;
		}
	}

	/* Grain (grain.ts) is the top layer of every surface, blended with overlay. */
	.module,
	.channel,
	.dock :global(:is(.keycap, .thumb)) {
		background-blend-mode: overlay, normal;
	}

	/* Dock Module: the machined body. Strokes are inset rings, so they add no size (as in Pencil). */
	.module {
		padding: var(--dock-space);
		border-radius: 22px;
		background:
			var(--grain, none) 0 0 / var(--grain-size, 128px),
			var(--dock-surface);
		box-shadow:
			inset 0 0 0 1px #ffffff0d,
			inset 0 1px 0 #ffffff14,
			inset 0 -1px 0 #ff5a3638,
			0 8px 24px #00000047;

		@media (forced-colors: active) {
			border: 1px solid CanvasText;
		}
	}

	/* Dock Channel: the recessed track the keys sit in. */
	.channel {
		display: flex;
		gap: var(--dock-space);
		align-items: center;
		padding: var(--dock-space);
		border-radius: 16px;
		background:
			var(--grain, none) 0 0 / var(--grain-size, 128px),
			var(--dock-channel);
		box-shadow:
			inset 0 0 0 1px #00000066,
			inset 0 2px 5px #00000080,
			inset 0 -1px 0 #ffffff08;
		transition: --warm 0s 300ms;

		@media (hover: hover) {
			&:hover {
				--warm: 1;
				transition: --warm 0s 400ms;
			}
		}
	}

	.keys {
		position: relative;
		display: flex;
		gap: var(--dock-space);
		margin: 0;

		/* One LED that travels between keys. Reduced motion uses each key's own LED instead. */
		@media (prefers-reduced-motion: no-preference) {
			&::after {
				content: '';
				position: absolute;
				inset-block-start: calc(var(--key) / 2 + 9px);
				inset-inline-start: calc(var(--key) / 2 - 2px);
				inline-size: 4px;
				block-size: 4px;
				border-radius: 50%;
				background: var(--color-ember);
				box-shadow: 0 0 6px #ff5a36cc;
				opacity: var(--led-on, 0);
				translate: calc(var(--led-index, 0) * (var(--key) + var(--dock-space))) 0;
				pointer-events: none;
				forced-color-adjust: none;
				transition:
					translate 280ms ease-out,
					opacity 120ms ease-out;
				transition:
					translate 280ms
						linear(
							0,
							0.047,
							0.156,
							0.293,
							0.434,
							0.565,
							0.679,
							0.773,
							0.848,
							0.905,
							0.946,
							0.975,
							0.994,
							1.006,
							1.012,
							1.015,
							1.015,
							1.014,
							1.012,
							1.01,
							1.008,
							1.006,
							1.004,
							1.003,
							1
						),
					opacity 120ms ease-out;
			}
		}
	}

	/* Dock Groove: a 1px shadow line beside a 1px highlight line. */
	.groove {
		inline-size: 2px;
		block-size: 22px;
		background: linear-gradient(to right, #000000a6 50%, #ffffff12 50%);
	}

	/*
	 * Keycap: shared by DockKey and SoundKey. Raised by default ("default" variant);
	 * lit or held, it presses in ("active" variant) and travels 2px.
	 */
	.dock :global {
		.keycap {
			position: relative;
			display: grid;
			place-items: center;
			inline-size: var(--key);
			block-size: var(--key);
			padding: 0;
			border: 1px solid #ffffff0f;
			border-radius: 10px;
			background:
				var(--grain, none) 0 0 / var(--grain-size, 128px),
				linear-gradient(var(--dock-key-top), var(--dock-key-bottom));
			box-shadow:
				inset 0 1px 0 #ffffff1a,
				inset 0 -1px 0 #00000040,
				0 2px 5px #0000004d;
			color: var(--color-icon);
			cursor: pointer;
			-webkit-tap-highlight-color: transparent;
			transition:
				--dock-key-top 120ms ease-out,
				--dock-key-bottom 120ms ease-out,
				border-color 120ms ease-out,
				box-shadow 120ms ease-out,
				color 120ms ease-out;

			svg {
				inline-size: 20px;
				block-size: 20px;
				fill: currentColor;
			}

			@media (hover: hover) {
				&:hover {
					--dock-key-top: #38383d;
					--dock-key-bottom: #29292e;
					color: var(--color-text-soft);
				}
			}

			&:focus-visible {
				outline: 2px solid var(--color-focus);
				outline-offset: 2px;
			}

			&:is([data-lit], :active, [data-pressed]) {
				--dock-key-top: #1b1b1f;
				--dock-key-bottom: #212125;
				border-color: #ffffff0d;
				box-shadow:
					inset 0 2px 3px #00000099,
					inset 0 -1px 0 #ffffff0d;
				color: var(--color-text);
			}

			/* Lit: the icon shrinks to 18px and lifts to make room for the LED. */
			&[data-lit] svg {
				scale: 0.9;
				translate: 0 -4px;
			}

			@media (prefers-reduced-motion: no-preference) {
				/* Release springs back (Pencil keybed: k 420, ζ 0.78). */
				transition:
					--dock-key-top 120ms ease-out,
					--dock-key-bottom 120ms ease-out,
					border-color 120ms ease-out,
					box-shadow 120ms ease-out,
					color 120ms ease-out,
					translate 240ms ease-out;
				transition:
					--dock-key-top 120ms ease-out,
					--dock-key-bottom 120ms ease-out,
					border-color 120ms ease-out,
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

				svg {
					transition:
						scale 240ms ease-out,
						translate 240ms ease-out;
					transition:
						scale 240ms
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
							),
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

				/* Held: 2px of key travel, pressed in quickly. */
				&:is(:active, [data-pressed]) {
					translate: 0 2px;
					transition:
						--dock-key-top 80ms ease-out,
						--dock-key-bottom 80ms ease-out,
						border-color 80ms ease-out,
						box-shadow 80ms ease-out,
						color 80ms ease-out,
						translate 80ms ease-out;
				}
			}

			@media (forced-colors: active) {
				border-color: ButtonText;

				&[data-lit] {
					border-width: 2px;
				}
			}
		}
	}

	/*
	 * Tooltip: shared by every control in the channel. Visual only (aria-hidden);
	 * the control's own name is what assistive tech reads. Shows after the pointer
	 * rests 400ms on the channel, then instantly while moving between controls, and
	 * immediately on keyboard focus.
	 */
	.dock :global(.tip) {
		position: absolute;
		inset-block-end: calc(100% + 2 * var(--dock-space) + 8px);
		inset-inline-start: 50%;
		padding: 5px 7px;
		border-radius: 6px;
		background: var(--color-text);
		color: var(--color-bg);
		font: 400 11px/1 var(--font-mono);
		letter-spacing: 0.02em;
		white-space: nowrap;
		box-shadow: 0 6px 16px #00000066;
		pointer-events: none;
		opacity: 0;
		translate: -50% 0;
		transition: opacity 80ms ease-in;
	}

	@media (hover: hover) {
		.dock :global(:is(.keycap, .switch):hover > .tip) {
			opacity: var(--warm);
			transition: opacity 120ms ease-out;
		}
	}

	.dock :global(:is(.keycap, .switch):focus-visible > .tip) {
		opacity: 1;
		transition: opacity 120ms ease-out;
	}

	/* With motion: the label rises 4px and types in, one step per character. */
	@media (prefers-reduced-motion: no-preference) {
		.dock :global(.tip) {
			translate: -50% 4px;
			clip-path: inset(-12px 100% -12px -12px);
			transition:
				opacity 80ms ease-in,
				translate 80ms ease-in,
				clip-path 0s 80ms;
		}

		@media (hover: hover) {
			.dock :global(:is(.keycap, .switch):hover > .tip) {
				translate: -50% calc((1 - var(--warm)) * 4px);
				clip-path: inset(-12px calc((1 - var(--warm)) * 100% - var(--warm) * 12px) -12px -12px);
				transition:
					opacity 120ms ease-out,
					translate 120ms ease-out,
					clip-path calc(var(--chars) * 24ms) steps(var(--chars), jump-start);
			}
		}

		.dock :global(:is(.keycap, .switch):focus-visible > .tip) {
			translate: -50% 0;
			clip-path: inset(-12px);
			transition:
				opacity 120ms ease-out,
				translate 120ms ease-out,
				clip-path calc(var(--chars) * 24ms) steps(var(--chars), jump-start);
		}
	}
</style>
