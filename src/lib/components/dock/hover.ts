/**
 * Hover/focus handlers for a dock key that owns its icon's `active` state.
 *
 * Mouse and pen hover (including Apple Pencil hover on iPad) and keyboard focus
 * hold it while they last. Touch has no hover: on iOS a tap fires pointerenter
 * and then pointerleave straight after pointerup, which would start the motion
 * and reverse it at once. So touch plays it as a gesture instead: on from
 * pointerdown, held for `tapHoldMs` (or until the finger lifts, if later), then
 * eased back.
 */

/** Long enough for the dock icons' springs to settle before they ease back. */
const TAP_HOLD_MS = 700;

interface HoverHandlers {
	onpointerenter: (event: PointerEvent) => void;
	onpointerleave: (event: PointerEvent) => void;
	onpointerdown: (event: PointerEvent) => void;
	onpointerup: (event: PointerEvent) => void;
	onpointercancel: (event: PointerEvent) => void;
	onfocus: () => void;
	onblur: () => void;
}

export const hoverHandlers = (
	set: (active: boolean) => void,
	{ tapHoldMs = TAP_HOLD_MS }: { tapHoldMs?: number } = {}
): HoverHandlers => {
	let held = false;
	let holding = 0;

	const settle = (): void => {
		if (!held && !holding) set(false);
	};

	const lift = (event: PointerEvent): void => {
		if (event.pointerType !== 'touch') return;
		held = false;
		settle();
	};

	return {
		onpointerenter: (event) => {
			if (event.pointerType !== 'touch') set(true);
		},
		onpointerleave: (event) => {
			if (event.pointerType !== 'touch') set(false);
		},
		onpointerdown: (event) => {
			if (event.pointerType !== 'touch') return;
			held = true;
			set(true);
			clearTimeout(holding);
			holding = window.setTimeout(() => {
				holding = 0;
				settle();
			}, tapHoldMs);
		},
		onpointerup: lift,
		onpointercancel: lift,
		onfocus: () => set(true),
		onblur: () => set(false)
	};
};
