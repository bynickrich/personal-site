/**
 * @schema 2.11
 * @input mood: enum("idle","lookRight","lookLeft","reading","coding","listening","impressed","thinking","sleeping","alert","boop","night","secret") = "idle"
 * @input ember: string = "$color-ember"
 * @input bone: string = "$color-text"
 * @input muted: string = "$color-text-muted"
 * @input rule: string = "$gc-rule"
 * @input showGrid: boolean = true
 */
const W = pencil.width;
const H = pencil.height;
const s = Math.min(W / 68, H / 44);
const ox = (W - 68 * s) / 2;
const oy = (H - 44 * s) / 2;
const mood = pencil.input.mood;
const ember = pencil.input.ember;
const bone = pencil.input.bone;
const muted = pencil.input.muted;
const rule = pencil.input.rule;
const showGrid = pencil.input.showGrid;

const nodes = [];

const rect = (name, x, y, w, h, fill, r = 0, op = 1) => ({
	type: 'rectangle',
	name,
	x: ox + x * s,
	y: oy + y * s,
	width: w * s,
	height: h * s,
	fill,
	cornerRadius: r * s,
	opacity: op
});

const path = (name, d, x, y, w, h, vb, stroke, sw = 2.4, fill = undefined, op = 1) => {
	const n = {
		type: 'path',
		name,
		x: ox + x * s,
		y: oy + y * s,
		width: w * s,
		height: h * s,
		geometry: d,
		viewBox: vb,
		opacity: op
	};
	if (stroke) {
		n.stroke = stroke;
		n.strokeWidth = sw * s;
		n.strokeLinecap = 'round';
		n.strokeLinejoin = 'round';
	}
	if (fill) n.fill = fill;
	return n;
};

const ell = (name, cx, cy, r, fill, op = 1) => ({
	type: 'ellipse',
	name,
	x: ox + (cx - r) * s,
	y: oy + (cy - r) * s,
	width: r * 2 * s,
	height: r * 2 * s,
	fill,
	opacity: op
});

if (showGrid) {
	for (let gx = 10; gx <= 58; gx += 12) {
		for (let gy = 8; gy <= 36; gy += 14) {
			nodes.push(rect('Reticle', gx - 0.5, gy - 0.5, 1, 1, rule, 0, 0.32));
		}
	}
}

const glow = (cx, cy, rx, ry, col = ember, op = 0.24) => ({
	type: 'ellipse',
	name: 'Phosphor Halo',
	x: ox + (cx - rx) * s,
	y: oy + (cy - ry) * s,
	width: rx * 2 * s,
	height: ry * 2 * s,
	fill: col,
	opacity: op,
	effect: { type: 'blur', radius: Math.max(4, 7 * s) }
});

const eyePill = (name, cx, cy, w, h, fill = bone, r = 1.6) =>
	rect(name, cx - w / 2, cy - h / 2, w, h, fill, r);

const brow = (name, x1, y1, x2, y2, col = ember, sw = 1.6) => {
	const minX = Math.min(x1, x2) - 2,
		minY = Math.min(y1, y2) - 2;
	const bw = Math.max(4, Math.abs(x2 - x1) + 4),
		bh = Math.max(4, Math.abs(y2 - y1) + 4);
	return path(
		name,
		`M ${x1 - minX} ${y1 - minY} L ${x2 - minX} ${y2 - minY}`,
		minX,
		minY,
		bw,
		bh,
		[0, 0, bw, bh],
		col,
		sw
	);
};

const mouth = (name, d, col = ember, sw = 2.0) =>
	path(name, d, 18, 25, 32, 12, [0, 0, 32, 12], col, sw);

const corners = (col = rule, op = 0.45) => {
	nodes.push(
		path('Corner TL', 'M 0 4 L 0 0 L 4 0', 5, 5, 4, 4, [0, 0, 4, 4], col, 1, undefined, op)
	);
	nodes.push(
		path('Corner BR', 'M 4 0 L 4 4 L 0 4', 59, 35, 4, 4, [0, 0, 4, 4], col, 1, undefined, op)
	);
};

corners(mood === 'alert' ? ember : rule, mood === 'alert' ? 0.75 : 0.4);

if (mood === 'idle') {
	nodes.push(glow(34, 29, 14, 5, ember, 0.16));
	nodes.push(eyePill('Left Eye', 21, 16, 4.5, 9, bone, 1.5));
	nodes.push(eyePill('Right Eye', 47, 16, 4.5, 9, bone, 1.5));
	nodes.push(rect('Left Glint', 19.7, 12.6, 1.6, 2.2, ember, 0.6));
	nodes.push(rect('Right Glint', 45.7, 12.6, 1.6, 2.2, ember, 0.6));
	nodes.push(mouth('Signal Smile', 'M 6 4 C 11 9.5, 21 9.5, 26 4', ember, 2.2));
} else if (mood === 'lookRight') {
	nodes.push(glow(40, 29, 12, 5, ember, 0.15));
	nodes.push(eyePill('Left Eye', 27, 15.5, 4.5, 9.5, bone, 1.5));
	nodes.push(eyePill('Right Eye', 52, 15.5, 4.5, 9.5, bone, 1.5));
	nodes.push(rect('Left Glint', 27.6, 12.2, 1.6, 2.4, ember, 0.6));
	nodes.push(rect('Right Glint', 52.6, 12.2, 1.6, 2.4, ember, 0.6));
	nodes.push(mouth('Look Smile', 'M 10 5 C 15 9, 23 9, 28 4', ember, 2.1));
	nodes.push(rect('Pointer Pip', 60, 14.5, 2.5, 2.5, ember, 0.5));
} else if (mood === 'lookLeft') {
	nodes.push(glow(28, 29, 12, 5, ember, 0.15));
	nodes.push(eyePill('Left Eye', 16, 15.5, 4.5, 9.5, bone, 1.5));
	nodes.push(eyePill('Right Eye', 41, 15.5, 4.5, 9.5, bone, 1.5));
	nodes.push(rect('Left Glint', 14.5, 12.2, 1.6, 2.4, ember, 0.6));
	nodes.push(rect('Right Glint', 39.5, 12.2, 1.6, 2.4, ember, 0.6));
	nodes.push(mouth('Look Smile', 'M 4 4 C 9 9, 17 9, 22 5', ember, 2.1));
	nodes.push(rect('Pointer Pip', 5.5, 14.5, 2.5, 2.5, ember, 0.5));
} else if (mood === 'reading') {
	nodes.push(glow(34, 17, 22, 7, bone, 0.08));
	nodes.push(rect('Left Lens', 14, 12, 15, 9, undefined, 2));
	nodes.push(
		path('Left Frame', 'M 1 0 H 14 V 8 H 1 Z', 14, 12.5, 15, 8.5, [0, 0, 15, 8.5], bone, 1.5)
	);
	nodes.push(
		path('Right Frame', 'M 1 0 H 14 V 8 H 1 Z', 39, 12.5, 15, 8.5, [0, 0, 15, 8.5], bone, 1.5)
	);
	nodes.push(path('Bridge', 'M 0 1 H 10', 29, 15.5, 10, 2, [0, 0, 10, 2], muted, 1.4));
	nodes.push(rect('Left Scan', 17.5, 15.5, 6, 2.2, ember, 0.8));
	nodes.push(rect('Right Scan', 42.5, 15.5, 6, 2.2, ember, 0.8));
	nodes.push(mouth('Focus Line', 'M 8 6 H 24', ember, 1.8));
} else if (mood === 'coding') {
	nodes.push(glow(34, 17, 22, 8, ember, 0.14));
	nodes.push(path('Left Bracket', 'M 8 1 L 2 6 L 8 11', 15, 11, 10, 12, [0, 0, 10, 12], bone, 2.3));
	nodes.push(
		path('Right Bracket', 'M 2 1 L 8 6 L 2 11', 43, 11, 10, 12, [0, 0, 10, 12], bone, 2.3)
	);
	nodes.push(path('Slash', 'M 6 1 L 2 11', 30, 11, 8, 12, [0, 0, 8, 12], ember, 2.0));
	nodes.push(rect('Cursor Bar', 26, 30, 10, 2.4, ember, 0.6));
	nodes.push(rect('Cursor Block', 38, 29.2, 4, 4, bone, 0.5));
} else if (mood === 'listening') {
	nodes.push(glow(34, 26, 20, 8, ember, 0.16));
	nodes.push(
		path('Left Happy Eye', 'M 1 6 C 3 1, 9 1, 11 6', 15, 11, 12, 7, [0, 0, 12, 7], bone, 2.3)
	);
	nodes.push(
		path('Right Happy Eye', 'M 1 6 C 3 1, 9 1, 11 6', 41, 11, 12, 7, [0, 0, 12, 7], bone, 2.3)
	);
	const bars = [4, 9, 13, 7, 11, 14, 8, 5];
	bars.forEach((bh, i) => {
		const bx = 17 + i * 4.5;
		const isPeak = bh >= 11;
		nodes.push(rect('EQ ' + i, bx, 33 - bh, 2.6, bh, isPeak ? ember : bone, 0.8));
	});
} else if (mood === 'impressed') {
	nodes.push(glow(34, 17, 24, 10, ember, 0.2));
	nodes.push(
		path(
			'Left Star',
			'M 6 0 L 7.6 4.4 L 12 6 L 7.6 7.6 L 6 12 L 4.4 7.6 L 0 6 L 4.4 4.4 Z',
			15,
			10,
			12,
			12,
			[0, 0, 12, 12],
			undefined,
			0,
			ember
		)
	);
	nodes.push(
		path(
			'Right Star',
			'M 6 0 L 7.6 4.4 L 12 6 L 7.6 7.6 L 6 12 L 4.4 7.6 L 0 6 L 4.4 4.4 Z',
			41,
			10,
			12,
			12,
			[0, 0, 12, 12],
			undefined,
			0,
			ember
		)
	);
	nodes.push(ell('Left Core', 21, 16, 1.8, bone));
	nodes.push(ell('Right Core', 47, 16, 1.8, bone));
	nodes.push(mouth('Big Smile', 'M 5 3 C 10 11, 22 11, 27 3', bone, 2.2));
} else if (mood === 'thinking') {
	nodes.push(glow(34, 29, 14, 5, ember, 0.14));
	nodes.push(eyePill('Left Eye', 21, 16.5, 4.5, 8.5, bone, 1.5));
	nodes.push(eyePill('Right Squint', 47, 16.5, 9, 3.2, bone, 1.2));
	nodes.push(brow('Left Brow', 16, 10, 26, 9, ember, 1.7));
	nodes.push(brow('Right Brow', 42, 11.5, 52, 12.5, ember, 1.7));
	nodes.push(ell('Dot 1', 25, 30.5, 1.8, ember, 0.45));
	nodes.push(ell('Dot 2', 34, 30.5, 1.8, ember, 0.78));
	nodes.push(ell('Dot 3', 43, 30.5, 2.2, ember, 1));
} else if (mood === 'sleeping') {
	nodes.push(path('Left Lid', 'M 1 2 C 4 6, 8 6, 11 2', 15, 16, 12, 7, [0, 0, 12, 7], muted, 2.0));
	nodes.push(path('Right Lid', 'M 1 2 C 4 6, 8 6, 11 2', 41, 16, 12, 7, [0, 0, 12, 7], muted, 2.0));
	nodes.push(ell('Breath O', 34, 30, 2.5, ember, 0.55));
	nodes.push(
		path('Z Small', 'M 0 0 H 4 L 0 4 H 4', 51, 8, 4, 4, [0, 0, 4, 4], ember, 1.2, undefined, 0.75)
	);
	nodes.push(
		path('Z Tiny', 'M 0 0 H 3 L 0 3 H 3', 57, 5, 3, 3, [0, 0, 3, 3], ember, 1.0, undefined, 0.45)
	);
} else if (mood === 'alert') {
	nodes.push(glow(34, 22, 24, 14, ember, 0.22));
	nodes.push(
		path('Left X1', 'M 1 1 L 9 9 M 9 1 L 1 9', 16, 11, 10, 10, [0, 0, 10, 10], ember, 2.4)
	);
	nodes.push(
		path('Right X2', 'M 1 1 L 9 9 M 9 1 L 1 9', 42, 11, 10, 10, [0, 0, 10, 10], ember, 2.4)
	);
	nodes.push(mouth('Sawtooth', 'M 4 8 L 9 3 L 14 8 L 19 3 L 24 8 L 28 4', bone, 2.0));
} else if (mood === 'boop') {
	nodes.push(glow(34, 22, 20, 10, ember, 0.22));
	nodes.push(path('Left >', 'M 2 1 L 9 5.5 L 2 10', 16, 11, 10, 11, [0, 0, 10, 11], bone, 2.4));
	nodes.push(path('Right <', 'M 8 1 L 1 5.5 L 8 10', 42, 11, 10, 11, [0, 0, 10, 11], bone, 2.4));
	nodes.push(ell('Blush L', 13, 24, 2.2, ember, 0.5));
	nodes.push(ell('Blush R', 55, 24, 2.2, ember, 0.5));
	nodes.push(mouth('Cat Smile', 'M 7 5 C 10 9.5, 14 9.5, 16 6 C 18 9.5, 22 9.5, 25 5', ember, 2.1));
} else if (mood === 'night') {
	nodes.push(glow(34, 20, 18, 10, ember, 0.12));
	nodes.push(
		path(
			'Crescent L',
			'M 8 1 A 5 5 0 1 0 8 10 A 3.6 3.6 0 1 1 8 1 Z',
			16,
			11,
			10,
			11,
			[0, 0, 10, 11],
			undefined,
			0,
			bone
		)
	);
	nodes.push(
		path(
			'Crescent R',
			'M 8 1 A 5 5 0 1 0 8 10 A 3.6 3.6 0 1 1 8 1 Z',
			42,
			11,
			10,
			11,
			[0, 0, 10, 11],
			undefined,
			0,
			bone
		)
	);
	nodes.push(ell('Star Pip', 34, 12, 1.5, ember, 0.9));
	nodes.push(mouth('Calm Wave', 'M 7 6 C 12 8.5, 20 8.5, 25 6', ember, 1.8));
} else if (mood === 'secret') {
	nodes.push(glow(34, 17, 26, 9, ember, 0.26));
	nodes.push(rect('Visor Bar', 11, 12, 46, 8, ember, 2, 0.22));
	nodes.push(
		path(
			'Visor Outline',
			'M 2 0 H 44 L 46 2 V 6 L 44 8 H 2 L 0 6 V 2 Z',
			11,
			12,
			46,
			8,
			[0, 0, 46, 8],
			ember,
			1.6
		)
	);
	nodes.push(rect('Scanner Core', 20, 14.5, 16, 3, bone, 1.2));
	nodes.push(rect('Scanner Trail', 38, 14.5, 8, 3, ember, 1.2, 0.85));
	nodes.push(mouth('Smirk', 'M 8 7 C 16 8, 22 7, 27 3', bone, 2.2));
}

return nodes;
