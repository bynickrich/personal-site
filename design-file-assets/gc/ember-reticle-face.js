/**
 * @schema 2.11
 * @input mood: enum("idle","track","work","code","reading","sound","copied","alert","sleep","delight") = "idle"
 * @input dark: boolean = true
 * @input showGrid: boolean = false
 */
const w = pencil.width;
const h = pencil.height;
const s = Math.min(w / 68, h / 44);
const ox = (w - 68 * s) / 2;
const oy = (h - 44 * s) / 2;
const mood = pencil.input.mood;
const isDark = pencil.input.dark;

const ink = isDark ? '#F4F1EA' : '#1C1B19';
const inkSoft = isDark ? '#C9C6BE' : '#3A3834';
const inkMute = isDark ? '#52504B' : '#9E9A92';
const ember = isDark ? '#FF5A36' : '#C8321A';
const emberGlow = isDark ? '#FF5A3666' : '#C8321A40';
const gridCol = isDark ? '#FFFFFF0F' : '#18181B12';

const px = (x) => ox + x * s;
const py = (y) => oy + y * s;
const ps = (v) => v * s;

const nodes = [];

if (pencil.input.showGrid) {
	for (let gx = 8; gx <= 60; gx += 4) {
		nodes.push({
			type: 'rectangle',
			name: 'Grid V',
			x: px(gx),
			y: py(4),
			width: Math.max(0.5, ps(0.35)),
			height: ps(36),
			fill: gridCol
		});
	}
	for (let gy = 8; gy <= 36; gy += 4) {
		nodes.push({
			type: 'rectangle',
			name: 'Grid H',
			x: px(4),
			y: py(gy),
			width: ps(60),
			height: Math.max(0.5, ps(0.35)),
			fill: gridCol
		});
	}
}

const addRect = (name, x, y, rw, rh, fill, r = 0, effect) => {
	const n = {
		type: 'rectangle',
		name,
		x: px(x),
		y: py(y),
		width: ps(rw),
		height: ps(rh),
		fill,
		cornerRadius: ps(r)
	};
	if (effect) n.effect = effect;
	nodes.push(n);
};

const addPath = (name, x, y, pw, ph, vb, geom, opts = {}) => {
	nodes.push({
		type: 'path',
		name,
		x: px(x),
		y: py(y),
		width: ps(pw),
		height: ps(ph),
		viewBox: vb,
		geometry: geom,
		...opts
	});
};

const glow = (col = emberGlow, blur = 4.5) => [
	{
		type: 'shadow',
		shadowType: 'outer',
		color: col,
		offset: { x: 0, y: 0 },
		blur: ps(blur)
	}
];

// Subtle recessed corner reticle ticks (architectural hardware framing)
const tickColor = mood === 'alert' ? ember : inkMute;
addRect('Reticle TL H', 6, 5.5, 4, 1, tickColor);
addRect('Reticle TL V', 6, 5.5, 1, 3.5, tickColor);
addRect('Reticle TR H', 58, 5.5, 4, 1, tickColor);
addRect('Reticle TR V', 61, 5.5, 1, 3.5, tickColor);
addRect('Reticle BL H', 6, 37.5, 4, 1, tickColor);
addRect('Reticle BL V', 6, 35, 1, 3.5, tickColor);
addRect('Reticle BR H', 58, 37.5, 4, 1, tickColor);
addRect('Reticle BR V', 61, 35, 1, 3.5, tickColor);

// Top-right telemetry status pip (ember core)
const pipLit = mood !== 'sleep';
const pipColor = mood === 'sleep' ? inkMute : ember;
addRect('Telemetry Pip', 49.5, 6, 5, 1.8, pipColor, 0.9, pipLit ? glow(emberGlow, 3.5) : undefined);

// Eyes & mouth per mood
if (mood === 'idle') {
	// Two crisp vertical phosphor capsules with inner ember glint
	addRect('Left Eye', 17, 13, 6.5, 11, ink, 3.25);
	addRect('Right Eye', 44.5, 13, 6.5, 11, ink, 3.25);
	addRect('Left Glint', 20.5, 15, 1.8, 2.6, ember, 0.9, glow(emberGlow, 2));
	addRect('Right Glint', 48, 15, 1.8, 2.6, ember, 0.9, glow(emberGlow, 2));
	// Calm ember horizon bar with tiny center notch
	addRect('Mouth Left', 25, 30.5, 8, 2, ember, 1, glow(emberGlow, 3));
	addRect('Mouth Center', 34.5, 30.5, 2, 2, ink, 1);
	addRect('Mouth Right', 38, 30.5, 5, 2, ember, 1, glow(emberGlow, 3));
} else if (mood === 'track') {
	// Shifted right toward hovered dock key, alert & curious
	addRect('Left Eye', 22, 12.5, 6.5, 11.5, ink, 3.25);
	addRect('Right Eye', 49, 13.5, 5.5, 9.5, ink, 2.75);
	addRect('Left Pupil', 25.5, 15.5, 2, 3, ember, 1, glow(emberGlow, 2.5));
	addRect('Right Pupil', 51.8, 16, 1.8, 2.6, ember, 0.9, glow(emberGlow, 2.5));
	// Subtle directional chevron indicator on right edge
	addPath('Look Cue', 57, 16.5, 3, 5, [0, 0, 6, 10], 'M1 1 L5 5 L1 9', {
		stroke: ember,
		strokeWidth: ps(1.4),
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: '#00000000'
	});
	// Slightly raised asymmetric smile bar
	addPath('Mouth', 28, 29, 17, 5, [0, 0, 34, 10], 'M2 5 Q17 9 32 2', {
		stroke: ember,
		strokeWidth: ps(2.1),
		strokeLinecap: 'round',
		fill: '#00000000',
		effect: glow(emberGlow, 3.5)
	});
} else if (mood === 'work') {
	// Focused visor-squint + inspecting monocle frame on right eye
	addRect('Left Eye', 16.5, 15.5, 8, 5.5, ink, 2.75);
	addRect('Left Brow', 15.5, 12, 10, 1.5, inkSoft, 0.75);
	// Right eye: precision reticle aperture ring + ember center
	addPath(
		'Right Aperture',
		42.5,
		11.5,
		11,
		11,
		[0, 0, 22, 22],
		'M4 1 H18 L21 4 V18 L18 21 H4 L1 18 V4 Z',
		{
			stroke: ink,
			strokeWidth: ps(1.6),
			fill: '#00000000'
		}
	);
	addRect('Right Core', 46, 15, 4, 4, ember, 1, glow(emberGlow, 4));
	// Steady analytical baseline
	addRect('Mouth', 24, 30.5, 20, 2, ember, 1, glow(emberGlow, 3));
} else if (mood === 'code') {
	// Technical angle-bracket eyes: < >
	addPath('Left Bracket', 15.5, 12.5, 10, 12, [0, 0, 20, 24], 'M16 3 L4 12 L16 21', {
		stroke: ink,
		strokeWidth: ps(2.4),
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: '#00000000'
	});
	addPath('Right Bracket', 42.5, 12.5, 10, 12, [0, 0, 20, 24], 'M4 3 L16 12 L4 21', {
		stroke: ink,
		strokeWidth: ps(2.4),
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: '#00000000'
	});
	// Ember slash / cursor blink in center
	addPath('Slash', 31.5, 13.5, 5, 10, [0, 0, 10, 20], 'M8 2 L2 18', {
		stroke: ember,
		strokeWidth: ps(2),
		strokeLinecap: 'round',
		fill: '#00000000',
		effect: glow(emberGlow, 4)
	});
	// Terminal prompt underscore
	addRect('Prompt', 27, 30.5, 14, 2.2, ember, 1, glow(emberGlow, 3));
} else if (mood === 'reading') {
	// Soft half-lidded eyes looking slightly down-left at copy
	addRect('Left Eye', 17, 17, 7, 6.5, ink, 2.5);
	addRect('Right Eye', 43, 17, 7, 6.5, ink, 2.5);
	addRect('Left Lid', 15.5, 14.5, 10, 2, inkSoft, 1);
	addRect('Right Lid', 41.5, 14.5, 10, 2, inkSoft, 1);
	addRect('Left Focus', 18.5, 20, 2, 2, ember, 1);
	addRect('Right Focus', 44.5, 20, 2, 2, ember, 1);
	// Subtle line-progress bar mouth
	addRect('Read Track', 21, 30.5, 26, 2, inkMute, 1);
	addRect('Read Fill', 21, 30.5, 16, 2, ember, 1, glow(emberGlow, 3));
} else if (mood === 'sound') {
	// Happy curved eyes + live ember 5-bar equalizer mouth
	addPath('Left Arc', 15.5, 14, 11, 7, [0, 0, 22, 14], 'M2 11 Q11 1 20 11', {
		stroke: ink,
		strokeWidth: ps(2.4),
		strokeLinecap: 'round',
		fill: '#00000000'
	});
	addPath('Right Arc', 41.5, 14, 11, 7, [0, 0, 22, 14], 'M2 11 Q11 1 20 11', {
		stroke: ink,
		strokeWidth: ps(2.4),
		strokeLinecap: 'round',
		fill: '#00000000'
	});
	const bars = [4, 9, 6.5, 11, 5, 8, 4];
	bars.forEach((bh, i) => {
		addRect(
			'EQ ' + i,
			20.5 + i * 4.2,
			33 - bh,
			2.4,
			bh,
			i === 3 ? ink : ember,
			1.2,
			glow(emberGlow, 3)
		);
	});
} else if (mood === 'copied') {
	// Crisp checkmark right eye + winking left eye + triumphant grin
	addRect('Left Wink', 16, 17.5, 9, 2.4, ink, 1.2);
	addPath('Right Check', 42, 13, 11, 10, [0, 0, 22, 20], 'M2 11 L8 17 L20 3', {
		stroke: ember,
		strokeWidth: ps(2.6),
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: '#00000000',
		effect: glow(emberGlow, 4.5)
	});
	addPath('Grin', 24, 28, 20, 6, [0, 0, 40, 12], 'M2 2 Q20 12 38 2', {
		stroke: ink,
		strokeWidth: ps(2.2),
		strokeLinecap: 'round',
		fill: '#00000000'
	});
} else if (mood === 'alert') {
	// 404 / Error: geometric X eyes in ember + stepped zigzag flatline
	addPath('Left X', 16.5, 13, 9.5, 9.5, [0, 0, 20, 20], 'M3 3 L17 17 M17 3 L3 17', {
		stroke: ember,
		strokeWidth: ps(2.4),
		strokeLinecap: 'round',
		fill: '#00000000',
		effect: glow(emberGlow, 4)
	});
	addPath('Right X', 42, 13, 9.5, 9.5, [0, 0, 20, 20], 'M3 3 L17 17 M17 3 L3 17', {
		stroke: ember,
		strokeWidth: ps(2.4),
		strokeLinecap: 'round',
		fill: '#00000000',
		effect: glow(emberGlow, 4)
	});
	addPath('Zigzag', 21, 29, 26, 5, [0, 0, 52, 10], 'M2 7 L10 3 L18 7 L26 3 L34 7 L42 3 L50 7', {
		stroke: ink,
		strokeWidth: ps(2),
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: '#00000000'
	});
} else if (mood === 'sleep') {
	// Standby / idle timeout: dim downward U lids + breathing ember dot
	addPath('Left Shut', 16, 17, 10, 5, [0, 0, 20, 10], 'M2 2 Q10 9 18 2', {
		stroke: inkSoft,
		strokeWidth: ps(2),
		strokeLinecap: 'round',
		fill: '#00000000'
	});
	addPath('Right Shut', 42, 17, 10, 5, [0, 0, 20, 10], 'M2 2 Q10 9 18 2', {
		stroke: inkSoft,
		strokeWidth: ps(2),
		strokeLinecap: 'round',
		fill: '#00000000'
	});
	addRect('Standby Dot', 32, 30, 4, 2.2, ember, 1.1, glow(emberGlow, 3));
} else if (mood === 'delight') {
	// Easter egg / clicked face: bright chevron happy eyes ^ ^ + wide ember arc
	addPath('Left Happy', 15.5, 13, 11, 8, [0, 0, 22, 16], 'M2 13 L11 3 L20 13', {
		stroke: ink,
		strokeWidth: ps(2.5),
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: '#00000000'
	});
	addPath('Right Happy', 41.5, 13, 11, 8, [0, 0, 22, 16], 'M2 13 L11 3 L20 13', {
		stroke: ink,
		strokeWidth: ps(2.5),
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: '#00000000'
	});
	addRect('Left Blush', 14, 23, 4.5, 2, ember, 1, glow(emberGlow, 3));
	addRect('Right Blush', 49.5, 23, 4.5, 2, ember, 1, glow(emberGlow, 3));
	addPath('Big Smile', 24, 27.5, 20, 7, [0, 0, 40, 14], 'M2 2 Q20 14 38 2', {
		stroke: ember,
		strokeWidth: ps(2.4),
		strokeLinecap: 'round',
		fill: '#00000000',
		effect: glow(emberGlow, 4.5)
	});
}

return nodes;
