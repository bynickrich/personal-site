const SETTLE = 'cubic-bezier(0.1, 0.9, 0.2, 1)';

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
	[...scope.querySelectorAll('.flat [data-turn]')]
		.filter(seen)
		.map((tile) => ({ tile, box: tile.getBoundingClientRect() }))
		.sort((a, b) => a.box.left + a.box.top * 0.35 - (b.box.left + b.box.top * 0.35))
		.forEach(({ tile }, order) => from(tile, '140px', 0, 520, 60 + Math.min(order, 12) * 40));
	const bend = scope.querySelector('.bend');
	if (bend) from(bend, '0', 0, 400, 520);
};
