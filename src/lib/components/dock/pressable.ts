import type { Attachment } from 'svelte/attachments';

import { createKeyVoice, dockSound } from './dock-sound.svelte';

/**
 * Makes an element behave like a physical key: `data-pressed` while it's held
 * (CSS uses it for key travel) and a press/release sound pair. Covers pointer and
 * keyboard, since `:active` doesn't reliably fire for Enter on links. Each key gets
 * its own voice, so the dock sounds like a row of real switches.
 */
export const pressable: Attachment<HTMLElement> = (node) => {
	const voice = createKeyVoice();
	let held = false;

	/* Whether the press made a sound. Pressing the mute key to turn sound back on
	   plays its own confirm, so its keyup shouldn't add a stray release. */
	let sounded = false;

	const press = (): void => {
		if (held) return;
		held = true;
		node.dataset.pressed = '';
		sounded = dockSound.press(voice);
	};

	const release = (): void => {
		if (!held) return;
		held = false;
		delete node.dataset.pressed;
		if (sounded) dockSound.release(voice);
	};

	const isActivationKey = (event: KeyboardEvent): boolean =>
		event.key === 'Enter' || (event.key === ' ' && node instanceof HTMLButtonElement);

	const onPointerDown = (event: PointerEvent): void => {
		if (event.button === 0) press();
	};
	const onKeyDown = (event: KeyboardEvent): void => {
		if (!event.repeat && isActivationKey(event)) press();
	};
	const onKeyUp = (event: KeyboardEvent): void => {
		if (isActivationKey(event)) release();
	};

	node.addEventListener('pointerdown', onPointerDown);
	node.addEventListener('pointerup', release);
	node.addEventListener('pointerleave', release);
	node.addEventListener('pointercancel', release);
	node.addEventListener('keydown', onKeyDown);
	node.addEventListener('keyup', onKeyUp);
	node.addEventListener('blur', release);

	return () => {
		node.removeEventListener('pointerdown', onPointerDown);
		node.removeEventListener('pointerup', release);
		node.removeEventListener('pointerleave', release);
		node.removeEventListener('pointercancel', release);
		node.removeEventListener('keydown', onKeyDown);
		node.removeEventListener('keyup', onKeyUp);
		node.removeEventListener('blur', release);
	};
};
