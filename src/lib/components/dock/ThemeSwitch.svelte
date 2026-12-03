<script lang="ts">
	import { dockSound } from './dock-sound.svelte';
	import { dockIcons } from './icons';

	/*
	 * Two-state toggle over a tri-state model (Modern Web Guidance "dark-mode-toggle"):
	 * no stored value follows the system, and the only override stored is the
	 * opposite of the system. The pre-paint script in app.html applies the stored
	 * value, and global.css maps the <meta> onto `color-scheme`. Which slot looks
	 * selected, and the button's label, come from CSS, so they stay right without JS
	 * and when the system scheme changes.
	 */
	const STORAGE_KEY = 'color-scheme';
	type Scheme = 'light' | 'dark';

	const getMeta = (): HTMLMetaElement | null =>
		document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

	const applyStored = (stored: string | null): void => {
		const meta = getMeta();
		if (meta) meta.content = stored ?? 'light dark';
	};

	const toggle = (): void => {
		const meta = getMeta();
		if (!meta) return;

		const system: Scheme = window.matchMedia('(prefers-color-scheme: dark)').matches
			? 'dark'
			: 'light';
		const rendered: Scheme =
			meta.content === 'dark' || meta.content === 'light' ? meta.content : system;
		const target: Scheme = rendered === 'dark' ? 'light' : 'dark';
		/* Matching the system means undoing the override, so clear it rather than pin it. */
		const stored = target === system ? null : target;

		try {
			if (stored) localStorage.setItem(STORAGE_KEY, stored);
			else localStorage.removeItem(STORAGE_KEY);
		} catch {
			/* Storage blocked: still switch for this page view. */
		}
		applyStored(stored);
		dockSound.toggle(target === 'dark');
	};

	const onStorage = (event: StorageEvent): void => {
		if (event.key === STORAGE_KEY || event.key === null) applyStored(event.newValue);
	};
</script>

<svelte:window onstorage={onStorage} />

<button class="switch" type="button" onclick={toggle}>
	<span class="thumb" aria-hidden="true"></span>
	<span class="slot sun" aria-hidden="true">
		<svg viewBox="0 0 20 20"><path d={dockIcons.lightMode} /></svg>
	</span>
	<span class="slot moon" aria-hidden="true">
		<svg viewBox="0 0 20 20"><path d={dockIcons.darkMode} /></svg>
	</span>
	<span class="visually-hidden to-light">Switch to light theme</span>
	<span class="visually-hidden to-dark">Switch to dark theme</span>
	<span class="tip" aria-hidden="true" style:--chars={5}>Theme</span>
</button>

<style>
	/*
	 * --dark is 1 when the page renders dark and 0 when it renders light: pinned by
	 * the <meta>, otherwise following the system preference.
	 */
	.switch {
		--dark: 1;
	}

	@media (prefers-color-scheme: light) {
		:global(:root:not(:has(> head > meta[name='color-scheme'][content='dark']))) .switch {
			--dark: 0;
		}
	}

	:global(:root:has(> head > meta[name='color-scheme'][content='light'])) .switch {
		--dark: 0;
	}

	/* The label names the action: the opposite of what is on screen. */
	.to-dark {
		display: none;
	}

	@media (prefers-color-scheme: light) {
		:global(:root:not(:has(> head > meta[name='color-scheme'][content='dark']))) {
			.to-light {
				display: none;
			}

			.to-dark {
				display: inline;
			}
		}
	}

	:global(:root:has(> head > meta[name='color-scheme'][content='light'])) {
		.to-light {
			display: none;
		}

		.to-dark {
			display: inline;
		}
	}

	/* Theme Switch: a recessed 84×44 track (two keys wide) with two slots and a raised thumb. */
	.switch {
		position: relative;
		display: flex;
		align-items: stretch;
		inline-size: calc(2 * var(--key) - 4px);
		block-size: var(--key);
		padding: 4px;
		border: 0;
		border-radius: 10px;
		background: var(--dock-track);
		box-shadow:
			inset 0 0 0 1px #00000066,
			inset 0 2px 4px #00000099;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 2px;
		}

		@media (forced-colors: active) {
			border: 1px solid ButtonText;
		}
	}

	.thumb {
		position: absolute;
		inset-block: 4px;
		inset-inline-start: 4px;
		inline-size: calc(50% - 4px);
		border: 1px solid #ffffff0f;
		border-radius: 6px;
		/* Grain layer comes from Dock.svelte (--grain), like the keycaps. */
		background:
			var(--grain, none) 0 0 / var(--grain-size, 128px),
			linear-gradient(var(--dock-key-top), var(--dock-key-bottom));
		box-shadow:
			inset 0 1px 0 #ffffff1a,
			inset 0 -1px 0 #00000040,
			0 2px 5px #0000004d;
		translate: calc(var(--dark) * 100%) 0;

		/* Same spring as the keys (Pencil keybed: k 420, ζ 0.78). The toggle sound's
		   landing click is timed to this (~170ms in). */
		@media (prefers-reduced-motion: no-preference) {
			transition: translate 240ms ease-out;
			transition: translate 240ms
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

		@media (forced-colors: active) {
			border-color: Highlight;
		}
	}

	.slot {
		position: relative;
		display: grid;
		flex: 1;
		place-items: center;

		svg {
			inline-size: 20px;
			block-size: 20px;
			fill: currentColor;
		}

		/* A color change, not movement, so it stays on under reduced motion. */
		transition: color 220ms ease-out;
	}

	/* The selected slot's icon glows ember; the other one sits dim. */
	.sun {
		color: color-mix(in srgb, var(--color-icon-dim) calc(var(--dark) * 100%), var(--color-ember));
	}

	.moon {
		color: color-mix(in srgb, var(--color-ember) calc(var(--dark) * 100%), var(--color-icon-dim));
	}
</style>
