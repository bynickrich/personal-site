import type { Attachment } from 'svelte/attachments';

/**
 * Headline swap ("designer" / "engineer"): sizes the mono copy so it is exactly
 * as wide as the serif word it stacks on. Both sit in one inline-grid cell and
 * only their opacity changes on hover, so the line never reflows under the
 * cursor (the old font-family swap did, and flickered).
 *
 * Re-fits when the serif word resizes (breakpoints, font loading).
 */
export const fitMono: Attachment<HTMLElement> = (node) => {
	const serif = node.querySelector<HTMLElement>('.serif');
	const mono = node.querySelector<HTMLElement>('.mono');
	if (!serif || !mono) return;

	const fit = (): void => {
		mono.style.fontSize = '1em';
		const ratio = serif.getBoundingClientRect().width / mono.getBoundingClientRect().width;
		mono.style.fontSize = `${Math.min(ratio, 1).toFixed(4)}em`;
	};

	fit();
	const observer = new ResizeObserver(fit);
	observer.observe(serif);
	document.fonts?.ready.then(fit).catch(() => {});
	return () => observer.disconnect();
};
