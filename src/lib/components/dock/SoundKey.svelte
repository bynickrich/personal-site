<script lang="ts">
	import { dockSound } from './dock-sound.svelte';
	import { dockIcons } from './icons';
	import { pressable } from './pressable';

	$effect(() => dockSound.sync());
</script>

<button
	class="keycap"
	type="button"
	aria-pressed={dockSound.enabled}
	onclick={() => dockSound.setEnabled(!dockSound.enabled)}
	{@attach pressable}
>
	<svg class="on" viewBox="0 0 20 20" aria-hidden="true"><path d={dockIcons.volumeUp} /></svg>
	<svg class="off" viewBox="0 0 20 20" aria-hidden="true"><path d={dockIcons.volumeOff} /></svg>
	<span class="visually-hidden">Sound effects</span>
	<span class="tip" aria-hidden="true" style:--chars={5}>Sound</span>
</button>

<style>
	/* Both icons stack in the keycap's grid cell. <html data-sound="off"> is set
	   before first paint (app.html), so the right one shows before hydration. */
	svg {
		grid-area: 1 / 1;
	}

	.off {
		display: none;
	}

	:global(:root[data-sound='off']) {
		.on {
			display: none;
		}

		.off {
			display: block;
			/* Muted, but still ≥ 3:1 against the keycap (WCAG 1.4.11). */
			color: var(--color-text-muted);
		}
	}
</style>
