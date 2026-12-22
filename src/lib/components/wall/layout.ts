import type { Section } from './content';

export interface Box {
	id: string;
	section: string;
	x: number;
	y: number;
	w: number;
	h: number;
}
export interface Stretch {
	section: Section;
	x: number;
	w: number;
	/** How many more rows there are than fit. Any at all, and the section scrolls down. */
	below: number;
	step: number;
}
export interface Plan {
	tall: boolean;
	name: number;
	head: number;
	/** One cell. Square on wide screens, taller than wide on phones. */
	cell: { w: number; h: number };
	gap: number;
	left: number;
	/** Where the tiles start, below the name and the section's title. */
	top: number;
	tiles: Box[];
	stretches: Stretch[];
	width: number;
	height: number;
}

/** Places every tile in pixels, so the bend can draw only the few tiles that cross it. */
export const plan = (sections: Section[], width: number, height: number, bend: number): Plan => {
	const tall = height > width * 1.1;
	const rows = tall ? 4 : 3;
	const gap = tall ? 8 : 10;
	const left = tall ? 18 : Math.min(88, width * 0.045);
	const gutter = tall ? 24 : Math.min(88, width * 0.045);
	// The masthead hangs off the top edge. Reserve the visible part and one line of section type.
	const name = tall
		? Math.min(144, width * 0.24, height * 0.14)
		: Math.min(width * 0.145, height * 0.2, 300);
	const head = tall ? 32 : Math.max(30, Math.min(height * 0.048, 60));
	const top = Math.round(name * 0.9 + head * 1.1 + 2 * gap);
	const bottom = tall ? 32 : Math.min(60, height * 0.045);
	const free = (height - top - bottom - gap * (rows - 1)) / rows;
	const h = Math.max(tall ? 130 : 156, Math.min(free, width * (tall ? 0.54 : 0.165), 350));
	const w = tall
		? Math.min((width - left - gap - bend - Math.max(48, width * 0.12)) / 2, h * 1.15)
		: h;

	const tiles: Box[] = [];
	const stretches: Stretch[] = [];
	let x = left;
	for (const section of sections) {
		const map = (tall ? section.tall : section.wide).map((row) => row.split(' '));
		// Keep room for the title and up to three lines of copy in each index entry.
		const visible = section.dense ? Math.min(rows * 2, Math.floor((rows * (h + gap)) / 90)) : rows;
		const step = (rows * (h + gap)) / visible;
		for (const id of new Set(map.flat())) {
			const inRow = map.map((row) => row.indexOf(id));
			const first = inRow.findIndex((column) => column >= 0);
			const column = inRow[first];
			const across = map[first].lastIndexOf(id) - column + 1;
			const down = inRow.filter((at) => at >= 0).length;
			tiles.push({
				id,
				section: section.id,
				x: x + column * (w + gap),
				y: top + first * step,
				w: across * (w + gap) - gap,
				h: down * step - gap
			});
		}
		const end = x + map[0].length * (w + gap) - gap;
		stretches.push({
			section,
			x,
			w: end - x,
			step,
			below: Math.max(0, map.length - visible)
		});
		x = end + gutter;
	}
	const end = x - gutter;
	const trailing = tall ? Math.max(left + bend, width - left - (2 * w + gap)) : left + bend;
	return {
		tall,
		name,
		head,
		cell: { w, h },
		gap,
		left,
		top,
		tiles,
		stretches,
		width: Math.max(width, end + trailing),
		height: Math.max(height, top + rows * (h + gap) - gap + bottom)
	};
};
