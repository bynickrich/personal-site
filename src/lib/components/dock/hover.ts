/**
 * Hover/focus handlers for a dock key that owns its icon's `active` state.
 *
 * Touch is left out (Modern Web Guidance "navbar", hover preview): on iOS a tap
 * fires pointerenter and then pointerleave straight after pointerup, so the icon
 * would start its motion and snap back on every tap. Mouse and pen hover
 * (including Apple Pencil hover on iPad) and keyboard focus still drive it.
 */
export const hoverHandlers = (
	set: (active: boolean) => void
): {
	onpointerenter: (event: PointerEvent) => void;
	onpointerleave: () => void;
	onfocus: () => void;
	onblur: () => void;
} => ({
	onpointerenter: (event) => {
		if (event.pointerType !== 'touch') set(true);
	},
	onpointerleave: () => set(false),
	onfocus: () => set(true),
	onblur: () => set(false)
});
