/**
 * @schema 2.11
 * @input mood: enum("idle","track","code","delighted","clack","wink","jammed","sleep","xray","synth") = "idle"
 * @input ember: color = #FF5A36
 * @input bone: color = #F4F1EA
 * @input metal: color = #232328
 * @input dark: color = #0D0D10
 * @input lightMode: boolean = false
 */
const W = pencil.width;
const H = pencil.height;
const mood = pencil.input.mood || 'idle';
const ember = pencil.input.ember || '#FF5A36';
const bone = pencil.input.bone || '#F4F1EA';
const metal = pencil.input.metal || '#232328';
const dark = pencil.input.dark || '#0D0D10';
const lightMode = pencil.input.lightMode === true;

const u = Math.min(W / 68, H / 44);
const ox = (W - 68 * u) / 2;
const oy = (H - 44 * u) / 2;
const px = (v) => ox + v * u;
const py = (v) => oy + v * u;
const s = (v) => v * u;

const nodes = [];
const glowFx = lightMode
	? undefined
	: [
			{
				type: 'shadow',
				shadowType: 'outer',
				color: ember + '80',
				offset: { x: 0, y: 0 },
				blur: Math.max(2, s(3.2))
			}
		];
const softGlow = lightMode
	? undefined
	: [
			{
				type: 'shadow',
				shadowType: 'outer',
				color: ember + '44',
				offset: { x: 0, y: 0 },
				blur: Math.max(1.5, s(2))
			}
		];

const housingBg = lightMode ? '#D2CDC3' : '#151519';
const drumBg = lightMode ? '#E8E4DC' : '#1D1D22';
const drumBorder = lightMode ? '#B0AAA0' : '#32323A';
const seamColor = lightMode ? '#9E988E' : '#09090B';
const bladeColor = lightMode ? '#C5C0B6' : '#26262E';
const rimColor = lightMode ? '#8E897F' : '#3E3E48';

const rect = (name, x, y, w, h, fill, r, fx, stroke, sw) => {
	const n = { type: 'rectangle', name, x: px(x), y: py(y), width: s(w), height: s(h), fill };
	if (r) n.cornerRadius = s(r);
	if (fx) n.effect = fx;
	if (stroke) {
		n.stroke = stroke;
		n.strokeWidth = s(sw || 1);
	}
	nodes.push(n);
};

const ell = (name, x, y, w, h, fill, fx, stroke, sw) => {
	const n = { type: 'ellipse', name, x: px(x), y: py(y), width: s(w), height: s(h), fill };
	if (fx) n.effect = fx;
	if (stroke) {
		n.stroke = stroke;
		n.strokeWidth = s(sw || 1.2);
	}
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

// Machined inner faceplate recessed housing
rect('Faceplate Recess', 1.5, 1.5, 65, 41, housingBg, 3.5, undefined, drumBorder, 0.9);

// Knurled side thumbwheel ticks (left & right edges showing physical spin capability)
for (let ty = 8; ty <= 34; ty += 4.5) {
	rect('Knurl L', 2.8, ty, 1.8, 1.6, rimColor, 0.4);
	rect('Knurl R', 63.4, ty, 1.8, 1.6, rimColor, 0.4);
}

// Helper: Mechanical Camera-Iris Eye Drum (18x18 aperture housing at cx, cy)
const drawIrisEye = (label, cx, cy, style) => {
	const r = 9;
	// Outer machined bezel ring
	ell(label + ' Ring', cx - r, cy - r, r * 2, r * 2, dark, undefined, rimColor, 1.2);
	// Subtle iris blade segments (octagonal inner mechanical ring)
	ell(label + ' Blades', cx - 7, cy - 7, 14, 14, bladeColor, undefined, seamColor, 0.8);

	if (style === 'open') {
		ell(label + ' Core', cx - 5, cy - 5, 10, 10, bone, undefined, ember, 1.2);
		ell(label + ' Pupil', cx - 2.2, cy - 2.2, 4.4, 4.4, dark);
		rect(label + ' Spec', cx + 0.8, cy - 2.6, 1.6, 1.6, ember, 0.8);
	} else if (style === 'right') {
		ell(label + ' Core', cx - 5, cy - 5, 10, 10, bone, undefined, ember, 1);
		ell(label + ' Pupil', cx + 0.2, cy - 2.2, 4.4, 4.4, dark);
		rect(label + ' Spec', cx + 2.4, cy - 1.2, 1.8, 1.8, ember, 0.9, softGlow);
	} else if (style === 'squint') {
		// Mechanical top & bottom shutter blades closed halfway
		rect(label + ' Slit', cx - 5.5, cy - 2.2, 11, 4.4, ember, 1.2, glowFx);
		rect(label + ' Center', cx - 1.5, cy - 1.5, 3, 3, bone, 0.8);
	} else if (style === 'chevron') {
		// Delighted upward shutter arch
		path(
			label + ' Arch',
			cx - 5.5,
			cy - 3.5,
			11,
			7,
			[0, 0, 11, 7],
			'M 1.5 5.5 L 5.5 1.5 L 9.5 5.5',
			null,
			ember,
			2.3,
			glowFx
		);
	} else if (style === 'closed') {
		// Fully closed iris blades with thin horizontal seam
		rect(label + ' Seam', cx - 6, cy - 0.9, 12, 1.8, seamColor, 0.8);
		rect(label + ' Glow', cx - 2.5, cy - 0.7, 5, 1.4, ember + '99', 0.7);
	} else if (style === 'crosshair') {
		// X-Ray reticle iris
		ell(label + ' Reticle', cx - 4.5, cy - 4.5, 9, 9, dark, glowFx, ember, 1.5);
		rect(label + ' H', cx - 6.5, cy - 0.6, 13, 1.2, ember, 0.5);
		rect(label + ' V', cx - 0.6, cy - 6.5, 1.2, 13, ember, 0.5);
		ell(label + ' Dot', cx - 1.4, cy - 1.4, 2.8, 2.8, bone);
	} else if (style === 'star') {
		// Synth lab ember starburst iris
		path(
			label + ' Star',
			cx - 5,
			cy - 5,
			10,
			10,
			[0, 0, 10, 10],
			'M 5 0.5 L 6.5 3.5 L 9.5 5 L 6.5 6.5 L 5 9.5 L 3.5 6.5 L 0.5 5 L 3.5 3.5 Z',
			ember,
			null,
			0,
			glowFx
		);
	} else if (style === 'jam') {
		// 404 jammed shutter: tilted X blades
		path(
			label + ' Jam',
			cx - 4.5,
			cy - 4.5,
			9,
			9,
			[0, 0, 9, 9],
			'M 1.2 1.2 L 7.8 7.8 M 7.8 1.2 L 1.2 7.8',
			null,
			ember,
			2.1,
			glowFx
		);
	} else if (style === 'half') {
		// Mid-flip mechanical shutter
		rect(label + ' Top', cx - 5.5, cy - 4.5, 11, 3.8, bone, 1);
		rect(label + ' Bot', cx - 5.5, cy + 0.8, 11, 3.8, ember, 1, softGlow);
	}
};

// Draw Twin Mechanical Iris Eyes
if (mood === 'idle') {
	drawIrisEye('Eye L', 21, 14.5, 'open');
	drawIrisEye('Eye R', 47, 14.5, 'open');
} else if (mood === 'track') {
	drawIrisEye('Eye L', 21, 14.5, 'right');
	drawIrisEye('Eye R', 47, 14.5, 'right');
} else if (mood === 'code') {
	drawIrisEye('Eye L', 21, 14.5, 'squint');
	drawIrisEye('Eye R', 47, 14.5, 'squint');
} else if (mood === 'delighted') {
	drawIrisEye('Eye L', 21, 14.5, 'chevron');
	drawIrisEye('Eye R', 47, 14.5, 'chevron');
} else if (mood === 'clack') {
	drawIrisEye('Eye L', 21, 14.5, 'half');
	drawIrisEye('Eye R', 47, 14.5, 'open');
} else if (mood === 'wink') {
	drawIrisEye('Eye L', 21, 14.5, 'open');
	drawIrisEye('Eye R', 47, 14.5, 'chevron');
} else if (mood === 'jammed') {
	drawIrisEye('Eye L', 21, 14.5, 'jam');
	drawIrisEye('Eye R', 47, 14.5, 'jam');
} else if (mood === 'sleep') {
	drawIrisEye('Eye L', 21, 14.5, 'closed');
	drawIrisEye('Eye R', 47, 14.5, 'closed');
} else if (mood === 'xray') {
	drawIrisEye('Eye L', 21, 14.5, 'crosshair');
	drawIrisEye('Eye R', 47, 14.5, 'crosshair');
} else if (mood === 'synth') {
	drawIrisEye('Eye L', 21, 14.5, 'star');
	drawIrisEye('Eye R', 47, 14.5, 'star');
}

// Center bridge screw pip between the two iris drums
ell('Bridge Screw', 32.5, 13, 3, 3, rimColor);
rect('Screw Slot', 33.1, 14.2, 1.8, 0.7, seamColor);

// Lower Split-Flap Mouth Drum (wide 46x12.5 mechanical flap bay with hinge pins & horizontal center split seam!)
rect('Flap Bay', 11, 27, 46, 12.5, drumBg, 2.2, undefined, drumBorder, 1);
// Left & right metal hinge pins on the split-flap drum
rect('Hinge L', 9.6, 32.2, 2.2, 2.2, rimColor, 0.5);
rect('Hinge R', 56.2, 32.2, 2.2, 2.2, rimColor, 0.5);

// Glowing ember glyph cut into the split-flap card
if (mood === 'idle' || mood === 'track') {
	// Warm mechanical smile bar cut through the flap
	path(
		'Flap Smile',
		22,
		30.2,
		24,
		6.2,
		[0, 0, 24, 6.2],
		'M 2 1.5 L 5.5 4.8 L 18.5 4.8 L 22 1.5',
		null,
		ember,
		2.2,
		glowFx
	);
} else if (mood === 'code') {
	// 3 code prompt bars > _
	path(
		'Flap Prompt',
		20,
		30.2,
		8,
		6,
		[0, 0, 8, 6],
		'M 1.5 1 L 6 3 L 1.5 5',
		null,
		ember,
		1.8,
		glowFx
	);
	rect('Flap Cursor', 31, 32.5, 16, 2.2, bone, 0.8);
} else if (mood === 'delighted') {
	// Wide illuminated ember grin pill
	path(
		'Flap Grin',
		20,
		29.8,
		28,
		7,
		[0, 0, 28, 7],
		'M 2 1.5 L 6 5.5 L 22 5.5 L 26 1.5 Z',
		ember,
		ember,
		1.4,
		glowFx
	);
} else if (mood === 'clack') {
	// Mid-flip split-flap bars (top flap falling!)
	rect('Flip Bar 1', 16, 29.5, 8, 2.6, ember, 0.6, softGlow);
	rect('Flip Bar 2', 26, 29.5, 16, 2.6, bone, 0.6);
	rect('Flip Bar 3', 44, 29.5, 8, 2.6, ember, 0.6, softGlow);
	rect('Flip Bar 4', 20, 34.8, 28, 2.2, ember + '88', 0.6);
} else if (mood === 'wink') {
	// Asymmetric smirk flap
	path(
		'Flap Smirk',
		22,
		30,
		24,
		6.5,
		[0, 0, 24, 6.5],
		'M 2 4.8 L 16 4.8 L 22 1.4',
		null,
		ember,
		2.3,
		glowFx
	);
} else if (mood === 'jammed') {
	// Zig-zag jammed flap warning
	path(
		'Flap Jam',
		18,
		30.2,
		32,
		6,
		[0, 0, 32, 6],
		'M 1 4.5 L 7 1.5 L 13 4.5 L 19 1.5 L 25 4.5 L 31 1.5',
		null,
		ember,
		2.1,
		glowFx
	);
} else if (mood === 'sleep') {
	// Dim standby slit
	rect('Flap Sleep', 26, 32.2, 16, 2, ember + '99', 1);
} else if (mood === 'xray') {
	// Caliper ticks across flap
	rect('XRay Line', 17, 32.5, 34, 1.8, ember, 0.8, glowFx);
	for (let tx = 17; tx <= 51; tx += 8.5) {
		rect('XRay Tick', tx, 30.2, 1.4, 6, bone, 0.4);
	}
} else if (mood === 'synth') {
	// 5-band audio equalizer bars inside flap
	const hs = [4, 7.5, 5.5, 8, 4.5];
	hs.forEach((bh, i) => {
		rect(
			'EQ ' + i,
			19 + i * 6.5,
			37.5 - bh,
			3.6,
			bh,
			i % 2 === 1 ? ember : bone,
			0.8,
			i % 2 === 1 ? glowFx : undefined
		);
	});
}

// Signature horizontal Solari split-flap hinge seam running cleanly across the mouth drum!
rect('Split Seam', 11.5, 32.9, 45, 0.9, seamColor);

return nodes;
