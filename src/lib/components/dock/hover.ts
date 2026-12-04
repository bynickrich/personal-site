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
	onfocus: (event: FocusEvent) => void;
	onblur: () => void;
}

/*
 * Each source holds the icon on independently, so one ending (the mouse leaving,
 * say) doesn't switch it off while another (keyboard focus) still applies. Focus
 * counts only when it's visible: a tap that focuses the key (Android) plays as a
 * touch gesture, not a hold that lasts until blur.
 */
export const hoverHandlers = (
	set: (active: boolean) => void,
	{ tapHoldMs = TAP_HOLD_MS }: { tapHoldMs?: number } = {}
): HoverHandlers => {
	let hovered = false;
	let focused = false;
	let held = false;
	let holding = 0;

	const update = (): void => set(hovered || focused || held || holding !== 0);

	const lift = (event: PointerEvent): void => {
		if (event.pointerType !== 'touch') return;
		held = false;
		update();
	};

	return {
		onpointerenter: (event) => {
			if (event.pointerType === 'touch') return;
			hovered = true;
			update();
		},
		onpointerleave: (event) => {
			if (event.pointerType === 'touch') return;
			hovered = false;
			update();
		},
		onpointerdown: (event) => {
			if (event.pointerType !== 'touch') return;
			held = true;
			clearTimeout(holding);
			holding = window.setTimeout(() => {
				holding = 0;
				update();
			}, tapHoldMs);
			update();
		},
		onpointerup: lift,
		onpointercancel: lift,
		onfocus: (event) => {
			focused =
				event.currentTarget instanceof Element && event.currentTarget.matches(':focus-visible');
			update();
		},
		onblur: () => {
			focused = false;
			update();
		}
	};
};
