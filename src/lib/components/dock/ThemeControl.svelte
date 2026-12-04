<script lang="ts">
	import { dockSound } from './dock-sound.svelte';
	import { settingsIcons } from './icons';
	import { settings, type Theme } from './settings.svelte';

	const options: { value: Theme; label: string; icon: keyof typeof settingsIcons }[] = [
		{ value: 'light', label: 'Light', icon: 'lightMode' },
		{ value: 'dark', label: 'Dark', icon: 'darkMode' },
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
	segment.
-->
<fieldset class="control">
	<legend class="visually-hidden">Theme</legend>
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
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d={settingsIcons[option.icon]} /></svg>
			{option.label}
			{#if option.value === 'system'}
				<!-- "Auto" names what it resolves to now (dark-mode-toggle guidance). -->
				<span class="visually-hidden">(currently {settings.systemTheme})</span>
			{/if}
		</label>
	{/each}
</fieldset>

<style>
	/* A recessed 40px track (32px segments + 4px inset), like the dock channel. */
	.control {
		display: flex;
		margin: 0;
		padding: 3px;
		border: 1px solid #00000066;
		border-radius: 12px;
		background: #0e0e10;
		box-shadow: inset 0 1px 4px #00000080;
		min-inline-size: 0;
	}

	.segment {
		display: flex;
		flex: 1;
		gap: 8px;
		align-items: center;
		block-size: 32px;
		padding-inline: 12px;
		border: 1px solid transparent;
		border-radius: 8px;
		color: var(--color-text-muted);
		font: 400 12px/16px var(--font-sans);
		cursor: pointer;
		transition:
			color 160ms ease-out,
			background-color 160ms ease-out,
			border-color 160ms ease-out,
			box-shadow 160ms ease-out;

		svg {
			flex: none;
			inline-size: 16px;
			block-size: 16px;
			fill: #6f6d68;
			transition: fill 160ms ease-out;
		}

		@media (hover: hover) {
			&:hover {
				color: var(--color-text-soft);
			}
		}

		/* Selected: a raised keycap, with the icon lit ember. */
		&:has(:checked) {
			border-color: #ffffff0a;
			background: linear-gradient(#34343a, #2c2c31 18%, #25252a);
			box-shadow: 0 2px 4px #00000052;
			color: var(--color-text);
			font-weight: 500;

			svg {
				fill: var(--color-ember);
			}
		}

		&:has(:focus-visible) {
			outline: 2px solid var(--color-focus);
			outline-offset: 2px;
		}

		@media (forced-colors: active) {
			&:has(:checked) {
				border-color: Highlight;
			}

			svg {
				fill: CanvasText;
			}
		}
	}
</style>
