<script lang="ts">
	import SettingsIcon, { type SettingsIconName } from '../dock-icons/SettingsIcon.svelte';
	import { dockSound } from './dock-sound.svelte';
	import { settings, type Theme } from './settings.svelte';

	const options: { value: Theme; label: string; icon: SettingsIconName }[] = [
		{ value: 'light', label: 'Light', icon: 'light' },
		{ value: 'dark', label: 'Dark', icon: 'dark' },
		{ value: 'system', label: 'Auto', icon: 'auto' }
	];

	const choose = (theme: Theme): void => {
		settings.setTheme(theme);
		dockSound.click();
	};
</script>

<!--
	Segmented Control: a native radio group, so arrow keys move between options and
	the group is a single tab stop. The radios are visually hidden; each label is a
	segment, and one raised thumb slides under the checked one.
-->
<fieldset class="control">
	<legend class="visually-hidden">Theme</legend>
	<span class="thumb" aria-hidden="true"></span>
	{#each options as option (option.value)}
		<label class="segment">
			<input
				class="visually-hidden"
				type="radio"
				name="dock-theme"
				value={option.value}
				checked={settings.theme === option.value}
				onchange={() => choose(option.value)}
			/>
			<span class="icon">
				<SettingsIcon icon={option.icon} active={settings.theme === option.value} />
			</span>
			{option.label}
			{#if option.value === 'system'}
				<!-- "Auto" names what it resolves to now (dark-mode-toggle guidance). -->
				<span class="visually-hidden">(currently {settings.systemTheme})</span>
			{/if}
		</label>
	{/each}
</fieldset>

<style>
	/*
	 * A recessed 40px track (32px segments + 4px inset), like the dock channel.
	 * --index follows the checked radio through :has(), so the thumb is right
	 * before hydration and without JS.
	 */
	.control {
		--index: 0;

		position: relative;
		display: flex;
		margin: 0;
		padding: 3px;
		border: 1px solid var(--dock-recess-ring);
		border-radius: var(--theme-control-radius, 12px);
		background: var(--dock-recess);
		box-shadow: inset 0 1px 4px var(--dock-recess-shadow);
		min-inline-size: 0;

		&:has([value='dark']:checked) {
			--index: 1;
		}

		&:has([value='system']:checked) {
			--index: 2;
		}
	}

	/* Thumb: a raised keycap, one segment wide, 4px in from the track's edge. */
	.thumb {
		position: absolute;
		inset-block: 3px;
		inset-inline-start: 3px;
		inline-size: calc((100% - 6px) / 3);
		border-radius: 8px;
		background: linear-gradient(
			var(--dock-key-top),
			var(--dock-key-mid) 18%,
			var(--dock-key-bottom)
		);
		box-shadow: var(--dock-key-raised);
		translate: calc(var(--index) * 100%) 0;

		@media (forced-colors: active) {
			border: 1px solid Highlight;
		}
	}

	/* The thumb slides only with motion on; otherwise it jumps to the new option. */
	@container style(--motion: full) {
		.thumb {
			transition: translate 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
		}
	}

	.segment {
		position: relative;
		display: flex;
		flex: 1;
		gap: 8px;
		align-items: center;
		block-size: 32px;
		padding-inline: 12px;
		border-radius: 8px;
		color: var(--color-text-muted);
		font: 400 12px/16px var(--font-sans);
		cursor: pointer;
		transition: color 160ms ease-out;

		.icon {
			display: flex;
			flex: none;
			color: light-dark(#7a7770, #6f6d68);
			transition: color 160ms ease-out;
		}

		@media (hover: hover) {
			&:hover {
				color: var(--color-text-soft);
			}
		}

		/* Selected: the label brightens and the icon lights ember; the thumb is under it. */
		&:has(:checked) {
			color: var(--color-text);
			font-weight: 500;

			.icon {
				color: var(--color-ember);
			}
		}

		&:has(:focus-visible) {
			outline: 2px solid var(--color-focus);
			outline-offset: 2px;
		}

		@media (forced-colors: active) {
			.icon {
				color: CanvasText;
			}
		}
	}
</style>
