/**
 * How pages change, learned from Metro (and the Continuum theme). Three rules:
 *   turning always means going deeper or coming back
 *   sliding always means moving sideways
 *   one landmark, the section's name, survives every change
 *
 * Going deeper happens in order: everything you didn't press turns away, then the tile you pressed
 * grows, then the new page turns in. Leaving and arriving never overlap.
 */

interface Spot {
	box: DOMRect;
	/** The left edge of the tile's own section, which it turns on. */
	hinge: number;
}
type Spots = Map<string, Spot>;

const SETTLE = 'cubic-bezier(0.1, 0.9, 0.2, 1)';
const TURN_AWAY = 'cubic-bezier(0.5, 0, 0.88, 0.32)';
/** Times below are written for a tile that takes this long to grow, then scaled. */
const GROW = 480;
/** Any further from its hinge and a tile sweeps across the whole screen. */
const REACH = 600;

/** Finds everything on screen that can turn. Parts of a page get their names here, just in time. */
export const tileSpots = (scope: HTMLElement): Spots => {
	const spots: Spots = new Map();
	const parts = [...scope.querySelectorAll<HTMLElement>('[data-turn]')];
	// Every read before any write, or each part would force its own layout.
	const boxes = parts.map((part) => part.getBoundingClientRect());
	const edge = Math.min(...boxes.map(({ left }) => left));
	for (const [index, part] of parts.entries()) {
		const box = boxes[index];
		if (box.bottom < 0 || box.top > innerHeight) continue;
		const name = `tile-${part.dataset.turn}`;
		part.style.setProperty('view-transition-name', name);
		part.style.setProperty('view-transition-class', part.dataset.stage ? 'tile stage' : 'tile');
		spots.set(name, { box, hinge: Math.max(edge, box.left - REACH) });
	}
	for (const section of scope.querySelectorAll('.flat section')) {
		const tiles = [...section.querySelectorAll<HTMLElement>('.tile')];
		const start = Math.min(...tiles.map((tile) => tile.getBoundingClientRect().left));
		for (const tile of tiles) {
			const name = tile.style.getPropertyValue('view-transition-name');
			if (!name) continue;
			const box = tile.getBoundingClientRect();
			spots.set(name, { box, hinge: Math.max(start, box.left - REACH) });
		}
	}
	return spots;
};

export const forgetSpots = (scope: HTMLElement): void => {
	for (const part of scope.querySelectorAll<HTMLElement>('[data-turn]'))
		part.style.removeProperty('view-transition-name');
};

const inOrder = (spots: Spots, staying: Spots): [string, Spot][] =>
	[...spots]
		.filter(([name]) => !staying.has(name))
		.sort(([, a], [, b]) => a.box.top + a.box.left * 0.35 - (b.box.top + b.box.left * 0.35));

/** Returns a cleanup: these are filled animations on <html>, so they'd leak into the next transition. */
export const turnstile = (
	before: Spots,
	after: Spots,
	back: boolean,
	open: number
): (() => void) => {
	const root = document.documentElement;
	const pace = open / GROW;
	const pose = (angle: number): string => `perspective(2000px) rotateY(${angle}deg)`;
	const origin = ({ box, hinge }: Spot): string => `${hinge - box.left}px 50%`;

	const leaving = inOrder(before, after).map(([name, spot], order) =>
		root.animate(
			[
				{ transform: pose(0), opacity: 1, transformOrigin: origin(spot) },
				{ opacity: 1, offset: 0.5 },
				{ transform: pose(back ? -56 : 70), opacity: 0, transformOrigin: origin(spot) }
			],
			{
				duration: 210 * pace,
				delay: Math.min(order, 10) * 12 * pace,
				easing: TURN_AWAY,
				fill: 'both',
				pseudoElement: `::view-transition-old(${name})`
			}
		)
	);
	const arriving = inOrder(after, before).map(([name, spot], order) =>
		root.animate(
			[
				{ transform: pose(back ? 48 : -62), opacity: 0, transformOrigin: origin(spot) },
				{ opacity: 1, offset: 0.3 },
				{ transform: pose(0), opacity: 1, transformOrigin: origin(spot) }
			],
			{
				duration: 380 * pace,
				delay: (420 + Math.min(order, 12) * 20) * pace,
				easing: SETTLE,
				fill: 'both',
				pseudoElement: `::view-transition-new(${name})`
			}
		)
	);

	return () => [...leaving, ...arriving].forEach((animation) => animation.cancel());
};

/** The first load: tiles slide in from the right, nearest first. The wall is somewhere you arrive. */
export const arrive = (scope: HTMLElement): void => {
	const from = (el: Element, x: string, opacity: number, duration: number, delay: number): void => {
		el.animate(
			{ translate: [`${x} 0`, '0 0'], opacity: [opacity, 1] },
			{ duration, delay, easing: SETTLE, fill: 'backwards' }
		);
	};
	const seen = (el: Element): boolean => {
		const { left, right, top } = el.getBoundingClientRect();
		return right > 0 && left < innerWidth && top < innerHeight;
	};
	const heading = [...scope.querySelectorAll('.flat .heading')].find(seen);
	const name = scope.querySelector('.name');
	if (name) from(name, '28vw', 0, 1100, 0);
	if (heading) from(heading, '140px', 0, 700, 60);
	[...scope.querySelectorAll('.flat .tile')]
		.filter(seen)
		.map((tile) => ({ tile, box: tile.getBoundingClientRect() }))
		.sort((a, b) => a.box.left + a.box.top * 0.35 - (b.box.left + b.box.top * 0.35))
		.forEach(({ tile }, order) => from(tile, '140px', 0, 520, 60 + Math.min(order, 12) * 40));
	const bend = scope.querySelector('.bend');
	if (bend) from(bend, '0', 0, 400, 520);
};
