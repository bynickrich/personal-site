<script lang="ts">
	import { page } from '$app/state';

	import { dockIcons, type DockIconName } from './icons';

	interface Props {
		href: string;
		label: string;
		icon: DockIconName;
	}

	let { href, label, icon }: Props = $props();

	/* Home matches exactly; section keys stay lit on their child routes. */
	const current = $derived(
		href === '/'
			? page.url.pathname === '/'
			: page.url.pathname === href || page.url.pathname.startsWith(`${href}/`)
	);
</script>

<a class="key" {href} aria-current={current ? 'page' : undefined}>
	<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d={dockIcons[icon]} /></svg>
	<span class="led" aria-hidden="true"></span>
	<span class="visually-hidden">{label}</span>
</a>

<style>
	/* Dock Key, "default" variant: a raised key. */
	.key {
		display: flex;
		flex-direction: column;
		gap: 4px;
		align-items: center;
		justify-content: center;
		inline-size: 44px;
		block-size: 44px;
		border: 1px solid #ffffff0f;
		border-radius: 10px;
		background: linear-gradient(var(--dock-key-top), var(--dock-key-bottom));
		box-shadow:
			inset 0 1px 0 #ffffff1a,
			inset 0 -1px 0 #00000040,
			0 2px 5px #0000004d;
		color: var(--color-icon);
		-webkit-tap-highlight-color: transparent;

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

		/* Dock Key, "active" variant: pressed in, bright icon, lit LED. :active previews it. */
		&[aria-current='page'],
		&:active {
			--dock-key-top: #1b1b1f;
			--dock-key-bottom: #212125;
			border-color: #ffffff0d;
			box-shadow:
				inset 0 2px 3px #00000099,
				inset 0 -1px 0 #ffffff0d;
			color: var(--color-text);
		}

		&[aria-current='page'] {
			.icon {
				inline-size: 18px;
				block-size: 18px;
			}

			.led {
				display: block;
			}
		}

		@media (prefers-reduced-motion: no-preference) {
			transition:
				box-shadow 120ms ease-out,
				color 120ms ease-out;
		}

		@media (forced-colors: active) {
			border-color: LinkText;

			&[aria-current='page'] {
				border-width: 2px;
			}
		}
	}

	.icon {
		inline-size: 20px;
		block-size: 20px;
		fill: currentColor;
	}

	.led {
		display: none;
		inline-size: 4px;
		block-size: 4px;
		border-radius: 50%;
		background: var(--color-ember);
		box-shadow: 0 0 6px #ff5a36cc;
	}
</style>
