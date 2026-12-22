import type { Section } from './content';

export interface Box {
	id: string;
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
}
export interface Plan {
	tall: boolean;
	/** One cell. Square on wide screens, taller than wide on phones. */
	cell: { w: number; h: number };
	left: number;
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
	const top = tall ? 68 : Math.min(112, Math.max(72, height * 0.115));
	const bottom = tall ? 20 : Math.min(48, height * 0.045);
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
			tiles.push({
				id,
				x: tilesX + column * (w + gap),
				y: top + first * (h + gap),
				w: across * (w + gap) - gap,
				h: down * (h + gap) - gap
			});
		}
		const end = tilesX + map[0].length * (w + gap) - gap;
		stretches.push({ section, x, w: end - x, tilesX });
		x = end + (tall ? gap : 72);
	}
	const end = x - (tall ? gap : 72);
	return {
		tall,
		cell: { w, h },
		left,
		tiles,
		stretches,
		width: Math.max(width, end + (end + left > width ? bend + 8 : left)),
		height: Math.max(height, top + rows * (h + gap) - gap + bottom)
	};
};
