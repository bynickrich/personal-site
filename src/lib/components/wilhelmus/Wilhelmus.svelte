<!--
	Site-wide easter egg (About › Formula 1): ⇧ + 1 plays the Wilhelmus, ⇧ + 1 or
	Escape stops it. Follows the dock's sound switch.
-->
<script lang="ts">
	import { dockSound } from '#lib/components/dock/dock-sound.svelte.js';

	import { anthem } from './anthem.svelte';

	const isTyping = (target: EventTarget | null): boolean =>
		target instanceof HTMLElement &&
		(target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

	const onkeydown = (event: KeyboardEvent): void => {
		if (event.key === 'Escape' && anthem.playing) {
			anthem.stop();
			return;
		}
		/* `code`, not `key`: ⇧1 types "!" on US layouts but other symbols elsewhere. */
		if (event.code !== 'Digit1' || !event.shiftKey || event.repeat) return;
		if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
		anthem.toggle();
	};

	/* Muting the dock mid-anthem stops it too. */
	$effect(() => {
		if (!dockSound.enabled) anthem.stop();
	});
</script>

<svelte:window {onkeydown} />

<p class="now-playing" role="status">
	{#if anthem.playing}
		<span class="pill">♪ Het Wilhelmus <kbd>⇧1</kbd> to stop</span>
	{:else if anthem.muted}
		<span class="pill">Sound is off — switch it on in the dock settings</span>
	{/if}
</p>

<style>
	.now-playing {
		position: fixed;
		inset: 16px 16px auto auto;
		z-index: 20;
		pointer-events: none;
	}

	.pill {
		display: inline-flex;
		gap: 8px;
		align-items: center;
		padding: 8px 12px;
		border: 1px solid color-mix(in srgb, var(--color-ember) 40%, transparent);
		border-radius: 999px;
		background: var(--color-bg);
		color: var(--color-text);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1px;
		text-transform: uppercase;
	}

	kbd {
		color: var(--color-ember);
		font: inherit;
	}
</style>
