<script lang="ts">
	import SettingsIcon, { type SettingsIconName } from '../dock-icons/SettingsIcon.svelte';

	interface Props {
		label: string;
		icon: SettingsIconName;
		checked: boolean;
		onchange: (checked: boolean) => void;
	}

	let { label, icon, checked, onchange }: Props = $props();

	/*
	 * Native switch (Modern Web Guidance "switch"): <input type="checkbox" switch>.
	 * `switch` isn't in Svelte's attribute types yet. role="switch" covers browsers
	 * without it; the control is fully custom-drawn, so no polyfill is needed.
	 */
	const switchAttribute = { switch: '' } as Record<string, string>;
</script>

<!-- Settings Row: a 40px row; the whole row is the label, so it's all clickable. -->
<label class="row">
	<span class="text">
		<!-- The icon follows the switch: it animates to "on" as the switch turns on. -->
		<span class="icon"><SettingsIcon {icon} active={checked} /></span>
		{label}
	</span>
	<input
		type="checkbox"
		role="switch"
		{...switchAttribute}
		{checked}
		onchange={(event) => onchange(event.currentTarget.checked)}
	/>
</label>

<style>
	.row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		block-size: 40px;
		padding-inline: var(--popover-inset, 12px);
		cursor: pointer;
	}

	.text {
		display: flex;
		gap: 8px;
		align-items: center;
		color: var(--color-text);
		font: 400 14px/16px var(--font-sans);

		.icon {
			display: flex;
			color: var(--color-icon);
		}
	}

	/* Toggle: a recessed 40×24 track with a 16px knob, 4px in from every edge. */
	input {
		appearance: none;
		display: flex;
		align-items: center;
		inline-size: 40px;
		block-size: 24px;
		margin: 0;
		/* 3px + the 1px border = the 4px inset in Pencil. */
		padding: 3px;
		border: 1px solid var(--dock-recess-ring);
		border-radius: 12px;
		background: var(--dock-recess);
		box-shadow: inset 0 1px 4px var(--dock-recess-shadow);
		cursor: pointer;
		transition:
			background-color 160ms ease-out,
			border-color 160ms ease-out;

		&::before {
			content: '';
			inline-size: 16px;
			block-size: 16px;
			box-sizing: border-box;
			border: 1px solid var(--dock-body-ring);
			border-radius: 50%;
			background: linear-gradient(
				var(--dock-key-top),
				var(--dock-key-mid) 18%,
				var(--dock-key-bottom)
			);
			box-shadow: var(--dock-key-raised);
		}

		&:checked {
			border-color: #ff5a3680;
			background: linear-gradient(#e8492a, #ff5a36);

			&::before {
				border-color: #00000014;
				background: linear-gradient(#f4f1ea, #d9d5cc);
				box-shadow: 0 1px 3px #00000052;
				translate: 16px 0;
			}
		}

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 2px;
		}

		@media (forced-colors: active) {
			border-color: ButtonText;

			&::before {
				background: ButtonText;
			}

			&:checked {
				background: Highlight;
			}
		}
	}

	/* The knob slides only when motion is on; otherwise it jumps across. */
	@container style(--motion: full) {
		input::before {
			transition: translate 200ms cubic-bezier(0.2, 0.8, 0.2, 1);
		}
	}
</style>
