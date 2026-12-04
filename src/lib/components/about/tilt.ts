import type { Attachment } from 'svelte/attachments';

/**
 * Cursor parallax for the About portrait: sets --tilt-x / --tilt-y (degrees) and
 * --shift-x / --shift-y (px) on the node as a mouse moves over it, and zeroes
 * them on leave. CSS applies them, only when motion is on. Mouse only: on touch a
 * tilt would just follow scrolling.
 */
export const tilt =
	(maxDegrees = 5, maxShift = 10): Attachment<HTMLElement> =>
	(node) => {
		let frame = 0;

		const set = (x: number, y: number): void => {
			node.style.setProperty('--tilt-x', `${(-y * maxDegrees).toFixed(2)}deg`);
			node.style.setProperty('--tilt-y', `${(x * maxDegrees).toFixed(2)}deg`);
			node.style.setProperty('--shift-x', `${(-x * maxShift).toFixed(1)}px`);
			node.style.setProperty('--shift-y', `${(-y * maxShift).toFixed(1)}px`);
		};

		const onMove = (event: PointerEvent): void => {
			if (event.pointerType !== 'mouse') return;
			const rect = node.getBoundingClientRect();
			/* -0.5 … 0.5 from the centre. */
			const x = (event.clientX - rect.left) / rect.width - 0.5;
			const y = (event.clientY - rect.top) / rect.height - 0.5;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => set(x, y));
		};

		const onLeave = (): void => {
			cancelAnimationFrame(frame);
			set(0, 0);
		};

		node.addEventListener('pointermove', onMove);
		node.addEventListener('pointerleave', onLeave);
		return () => {
			cancelAnimationFrame(frame);
			node.removeEventListener('pointermove', onMove);
			node.removeEventListener('pointerleave', onLeave);
		};
	};
