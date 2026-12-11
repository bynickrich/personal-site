/**
 * @schema 2.11
 * @input mood: enum("idle","look_right","look_left","smile","focus","wink","think","startled","sleep","sad") = "idle"
 * @input ember: color = #FF5A36
 * @input cream: color = #F4F1EA
 * @input ghost: color = #2A2930
 * @input glow: boolean = true
 */
const W = pencil.width;
const H = pencil.height;
const mood = pencil.input.mood || 'idle';
const ember = pencil.input.ember || '#FF5A36';
const cream = pencil.input.cream || '#F4F1EA';
const ghost = pencil.input.ghost || '#2A2930';
const glowOn = pencil.input.glow !== false;

const u = Math.min(W / 68, H / 44);
const ox = (W - 68 * u) / 2;
const oy = (H - 44 * u) / 2;
const px = (v) => ox + v * u;
const py = (v) => oy + v * u;
const s = (v) => v * u;

const nodes = [];
const glowFx = glowOn
	? [
			{
				type: 'shadow',
				shadowType: 'outer',
				color: ember + '66',
				offset: { x: 0, y: 0 },
				blur: Math.max(2, s(3.2))
			}
		]
	: undefined;
const creamGlowFx = glowOn
	? [
			{
				type: 'shadow',
				shadowType: 'outer',
				color: cream + '33',
				offset: { x: 0, y: 0 },
				blur: Math.max(1.5, s(2))
			}
		]
	: undefined;

const rect = (name, x, y, w, h, fill, r, fx) => {
	const n = { type: 'rectangle', name, x: px(x), y: py(y), width: s(w), height: s(h), fill };
	if (r) n.cornerRadius = s(r);
	if (fx) n.effect = fx;
	nodes.push(n);
};

const path = (name, x, y, w, h, vb, d, fill, stroke, sw, fx) => {
	const n = {
		type: 'path',
		name,
		x: px(x),
		y: py(y),
		width: s(w),
		height: s(h),
		viewBox: vb,
		geometry: d
	};
	if (fill) n.fill = fill;
	if (stroke) {
		n.stroke = stroke;
		n.strokeWidth = s(sw || 2);
		n.strokeLinecap = 'round';
		n.strokeLinejoin = 'round';
	}
	if (fx) n.effect = fx;
	nodes.push(n);
};

// Subtle recessed aperture corner brackets (gives it its own optical instrument identity)
const bLen = 4.5,
	bT = 1.1;
rect('Bracket TL H', 5, 5, bLen, bT, ghost, 0.4);
rect('Bracket TL V', 5, 5, bT, bLen, ghost, 0.4);
rect('Bracket TR H', 63 - bLen, 5, bLen, bT, ghost, 0.4);
rect('Bracket TR V', 63 - bT, 5, bT, bLen, ghost, 0.4);
rect('Bracket BL H', 5, 39 - bT, bLen, bT, ghost, 0.4);
rect('Bracket BL V', 5, 39 - bLen, bT, bLen, ghost, 0.4);
rect('Bracket BR H', 63 - bLen, 39 - bT, bLen, bT, ghost, 0.4);
rect('Bracket BR V', 63 - bT, 39 - bLen, bT, bLen, ghost, 0.4);

// Center optical reticle tick at top
rect('Top Tick', 33, 5, 2, 1.5, mood === 'focus' || mood === 'think' ? ember : ghost, 0.5);

// Helper for chamfered visor eye block
const eyeL = (x, y, w, h, r, fill, fx) =>
	rect('Left Eye', x, y, w, h, fill || cream, r ?? 2.2, fx ?? creamGlowFx);
const eyeR = (x, y, w, h, r, fill, fx) =>
	rect('Right Eye', x, y, w, h, fill || cream, r ?? 2.2, fx ?? creamGlowFx);

if (mood === 'idle') {
	// Calm split-visor rectangular eyes with warm ember lower pupil bar + subtle ember smile bar
	eyeL(16, 12, 11, 12, 2.5);
	rect('Left Catchlight', 19, 14.5, 3, 3, '#0E0E10', 0.8);
	eyeR(41, 12, 11, 12, 2.5);
	rect('Right Catchlight', 44, 14.5, 3, 3, '#0E0E10', 0.8);
	// Warm ember mouth bar with upturned corner pips
	rect('Mouth Core', 25, 31, 18, 2.6, ember, 1.3, glowFx);
	rect('Mouth Pip L', 22, 29.2, 3, 2.4, ember, 1, glowFx);
	rect('Mouth Pip R', 43, 29.2, 3, 2.4, ember, 1, glowFx);
} else if (mood === 'look_right') {
	// Tracking right toward hovered dock key
	eyeL(20, 12, 10.5, 11.5, 2.4);
	rect('Left Glint', 26.5, 14.5, 2.6, 2.6, ember, 0.8);
	eyeR(44.5, 12, 10.5, 11.5, 2.4);
	rect('Right Glint', 51, 14.5, 2.6, 2.6, ember, 0.8);
	// Shifted curious mouth
	rect('Mouth Core', 29, 31, 14, 2.5, ember, 1.2, glowFx);
	rect('Mouth Pip R', 43.5, 29, 2.8, 2.4, ember, 1, glowFx);
} else if (mood === 'look_left') {
	// Glancing left back at hero content
	eyeL(12.5, 12, 10.5, 11.5, 2.4);
	rect('Left Glint', 14, 14.5, 2.6, 2.6, ember, 0.8);
	eyeR(37.5, 12, 10.5, 11.5, 2.4);
	rect('Right Glint', 39, 14.5, 2.6, 2.6, ember, 0.8);
	rect('Mouth Core', 25, 31, 14, 2.5, ember, 1.2, glowFx);
	rect('Mouth Pip L', 21.5, 29, 2.8, 2.4, ember, 1, glowFx);
} else if (mood === 'smile') {
	// Happy squint arches (brand-distinct geometric chevrons, NOT curved circles)
	path(
		'Left Happy Eye',
		15,
		13,
		13,
		8,
		[0, 0, 13, 8],
		'M 1.5 6.5 L 6.5 1.8 L 11.5 6.5',
		null,
		cream,
		2.8,
		creamGlowFx
	);
	path(
		'Right Happy Eye',
		40,
		13,
		13,
		8,
		[0, 0, 13, 8],
		'M 1.5 6.5 L 6.5 1.8 L 11.5 6.5',
		null,
		cream,
		2.8,
		creamGlowFx
	);
	// Glowing ember cheek pips
	rect('Cheek L', 12, 23, 3.5, 2, ember, 1, glowFx);
	rect('Cheek R', 52.5, 23, 3.5, 2, ember, 1, glowFx);
	// Wide warm smile bracket
	path(
		'Smile',
		22,
		27,
		24,
		7.5,
		[0, 0, 24, 7.5],
		'M 2 1.8 L 6.5 5.8 L 17.5 5.8 L 22 1.8',
		null,
		ember,
		2.6,
		glowFx
	);
} else if (mood === 'focus') {
	// Reading case study / inspecting code: narrowed visor slits with ember focus bars
	rect('Brow L', 15, 11.5, 12.5, 2.2, ember, 1, glowFx);
	rect('Brow R', 40.5, 11.5, 12.5, 2.2, ember, 1, glowFx);
	eyeL(16, 15.5, 11, 6.5, 1.8);
	eyeR(41, 15.5, 11, 6.5, 1.8);
	// Flat steady telemetry mouth + progress dot
	rect('Mouth Focus', 25, 31, 14, 2.2, ember, 1, glowFx);
	rect('Mouth Dot', 41, 31, 2.4, 2.2, cream, 1);
} else if (mood === 'wink') {
	// Contact / greeting / playful copy action
	eyeL(16, 12, 11, 12, 2.5);
	rect('Left Catchlight', 19, 14.5, 3, 3, '#0E0E10', 0.8);
	// Crisp geometric wink chevron
	path(
		'Right Wink',
		40,
		14.5,
		13,
		7,
		[0, 0, 13, 7],
		'M 1.5 5.2 L 6.5 1.6 L 11.5 5.2',
		null,
		ember,
		2.8,
		glowFx
	);
	// Asymmetric smirk
	path(
		'Smirk',
		24,
		27.5,
		21,
		6.5,
		[0, 0, 21, 6.5],
		'M 2 4.5 L 14.5 4.5 L 19.2 1.5',
		null,
		ember,
		2.5,
		glowFx
	);
} else if (mood === 'think') {
	// Loading / routing: scanning pulse eyes + stepped waveform mouth
	eyeL(16, 15, 11, 5.5, 1.8, cream, creamGlowFx);
	eyeR(41, 12.5, 11, 8, 2, ember, glowFx);
	// 4-bar equalizer / processing pulse
	rect('Pulse 1', 23, 30.5, 4, 2.5, ghost, 1);
	rect('Pulse 2', 29, 28.5, 4, 4.5, ember, 1, glowFx);
	rect('Pulse 3', 35, 30, 4, 3, ember, 1, glowFx);
	rect('Pulse 4', 41, 31, 4, 2, ghost, 1);
} else if (mood === 'startled') {
	// Key pressed / click impact: expanded hollow ember rings + small O mouth
	path(
		'Startle L',
		15,
		11,
		13,
		13,
		[0, 0, 13, 13],
		'M 3 1 L 10 1 L 12 3 L 12 10 L 10 12 L 3 12 L 1 10 L 1 3 Z',
		null,
		ember,
		2.4,
		glowFx
	);
	rect('Pupil L', 20, 16, 3, 3, cream, 1);
	path(
		'Startle R',
		40,
		11,
		13,
		13,
		[0, 0, 13, 13],
		'M 3 1 L 10 1 L 12 3 L 12 10 L 10 12 L 3 12 L 1 10 L 1 3 Z',
		null,
		ember,
		2.4,
		glowFx
	);
	rect('Pupil R', 45, 16, 3, 3, cream, 1);
	// Chamfered O mouth
	path(
		'Mouth O',
		30.5,
		28,
		7,
		6.5,
		[0, 0, 7, 6.5],
		'M 2 1 L 5 1 L 6 2 L 6 4.5 L 5 5.5 L 2 5.5 L 1 4.5 L 1 2 Z',
		null,
		ember,
		2,
		glowFx
	);
} else if (mood === 'sleep') {
	// Idle timeout / night mode: dimmed horizontal lids + quiet ember standby dot
	rect('Lid L', 16, 19, 11, 2.5, '#5A5860', 1.2);
	rect('Lid R', 41, 19, 11, 2.5, '#5A5860', 1.2);
	rect('Lid L Ember', 19.5, 19, 4, 2.5, ember + 'CC', 1);
	rect('Lid R Ember', 44.5, 19, 4, 2.5, ember + 'CC', 1);
	rect('Standby Mouth', 30, 30.5, 8, 2.2, ember + 'CC', 1.1);
	// Subtle Z pips
	rect('Z1', 54.5, 10, 2.4, 1.8, ember, 0.5);
	rect('Z2', 57.5, 7, 2.8, 2, ember + 'AA', 0.5);
} else if (mood === 'sad') {
	// 404 / broken route: drooping outer-slanted brows + flat/downturned ember mouth
	path(
		'Sad Eye L',
		15.5,
		13,
		12,
		8,
		[0, 0, 12, 8],
		'M 1.5 6.2 L 10.5 2',
		null,
		cream,
		2.8,
		creamGlowFx
	);
	path(
		'Sad Eye R',
		40.5,
		13,
		12,
		8,
		[0, 0, 12, 8],
		'M 1.5 2 L 10.5 6.2',
		null,
		cream,
		2.8,
		creamGlowFx
	);
	// Downturned bracket
	path(
		'Frown',
		24,
		28,
		20,
		6.5,
		[0, 0, 20, 6.5],
		'M 2 5.2 L 6 1.8 L 14 1.8 L 18 5.2',
		null,
		ember,
		2.5,
		glowFx
	);
}

return nodes;
