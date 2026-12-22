/** Metro's signature exit: everything you didn't press swings away on one hinge, top to bottom. */

type Spots = Map<string, DOMRect>;

const SETTLE = 'cubic-bezier(0.1, 0.9, 0.2, 1)';
const TURN_AWAY = 'cubic-bezier(0.32, 0, 0.67, 0)';

export const tileSpots = (scope: HTMLElement): Spots =>
	new Map(
		[...scope.querySelectorAll<HTMLElement>('.flat .tile[style*="view-transition-name"]')].map(
			(tile) => [tile.style.getPropertyValue('view-transition-name'), tile.getBoundingClientRect()]
		)
	);

const swing = (
	spots: Spots,
	staying: Spots,
	animate: (name: string, origin: string, order: number) => Animation
): Animation[] => {
	const hinge = Math.min(...[...spots.values()].map((spot) => spot.left));
	return [...spots]
		.filter(([name]) => !staying.has(name))
		.sort(([, a], [, b]) => a.top + a.left * 0.35 - (b.top + b.left * 0.35))
		.map(([name, spot], order) => animate(name, `${hinge - spot.left}px 50%`, order));
};

/** Returns a cleanup: these are filled animations on <html>, so they'd leak into the next transition. */
export const turnstile = (
	before: Spots,
	after: Spots,
	back: boolean,
	open: number
): (() => void) => {
	const root = document.documentElement;
	const away = back ? -50 : 65;
	const pose = (angle: number): string => `perspective(2000px) rotateY(${angle}deg)`;

	const leaving = swing(before, after, (name, transformOrigin, order) =>
		root.animate(
			{ transform: [pose(0), pose(away)], opacity: [1, 0], transformOrigin },
			{
				duration: open * 0.5,
				delay: order * open * 0.05,
				easing: TURN_AWAY,
				fill: 'both',
				pseudoElement: `::view-transition-old(${name})`
			}
		)
	);
	const arriving = swing(after, before, (name, transformOrigin, order) =>
		root.animate(
			{ transform: [pose(-away), pose(0)], opacity: [0, 1], transformOrigin },
			{
				duration: open,
				delay: open * 0.4 + order * open * 0.05,
				easing: SETTLE,
				fill: 'both',
				pseudoElement: `::view-transition-new(${name})`
			}
		)
	);

	return () => [...leaving, ...arriving].forEach((animation) => animation.cancel());
};
