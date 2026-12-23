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
	/** Where the tiles start: after the intro, when there is one. */
	tilesX: number;
	/** How many more rows there are than fit. Any at all, and the section scrolls down. */
	below: number;
}
export interface Plan {
	tall: boolean;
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

const LEAD = 416;

/** Places every tile in pixels, so the bend can draw only the few tiles that cross it. */
export const plan = (sections: Section[], width: number, height: number, bend: number): Plan => {
	const tall = height > width * 1.1;
	const rows = tall ? 4 : 3;
	const gap = tall ? 8 : 12;
	const left = tall ? 16 : Math.min(80, width * 0.055);
	// The same sizes as --above, --name and --head: the name, then a section title, then the tiles.
	const name = tall
		? Math.min(72, (width - 32) / 7.2)
		: Math.min(Math.max(72, Math.min(height * 0.125, 144)), (width - 160) / 7.2);
	const head = tall ? 26 : Math.max(24, Math.min(height * 0.038, 40));
	const above = width <= 1184 || width <= 1.5 * height ? 52 : 20;
	const top = above + name * 0.77 + (tall ? 14 : 22) + head * 1.1 + gap;
	// Enough that a section with more rows shows the top of the next one.
	const bottom = tall ? 36 : Math.min(48, height * 0.045);
	const free = (height - top - bottom - gap * (rows - 1)) / rows;
	const h = Math.max(tall ? 130 : 160, Math.min(free, 384));
	const w = tall ? Math.min((width - left - gap - bend - 8) / 2, h * 1.15) : h;

	const tiles: Box[] = [];
	const stretches: Stretch[] = [];
	let x = left;
	for (const section of sections) {
		const map = (tall ? section.tall : section.wide).map((row) => row.split(' '));
		const tilesX = x + (section.lead && !tall ? LEAD : 0);
		for (const id of new Set(map.flat())) {
			const inRow = map.map((row) => row.indexOf(id));
			const first = inRow.findIndex((column) => column >= 0);
			const column = inRow[first];
			const across = map[first].lastIndexOf(id) - column + 1;
			const down = inRow.filter((at) => at >= 0).length;
			const bleed = section.bleed === id && column === 0 ? tilesX : 0;
			tiles.push({
				id,
				section: section.id,
				x: tilesX + column * (w + gap) - bleed,
				y: top + first * (h + gap),
				w: across * (w + gap) - gap + bleed,
				h: down * (h + gap) - gap
			});
		}
		const end = tilesX + map[0].length * (w + gap) - gap;
		stretches.push({ section, x, w: end - x, tilesX, below: Math.max(0, map.length - rows) });
		x = end + (tall ? gap : 72);
	}
	const end = x - (tall ? gap : 72);
	return {
		tall,
		cell: { w, h },
		gap,
		left,
		top,
		tiles,
		stretches,
		width: Math.max(width, end + (end + left > width ? bend + 8 : left)),
		height: Math.max(height, top + rows * (h + gap) - gap + bottom)
	};
};
