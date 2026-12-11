/**
 * @schema 2.11
 * @input mood: enum("idle","hover_work","hover_contact","pressed","loading","delighted","focused","not_found","sleep","strum") = "idle"
 * @input ember: color = #FF5A36
 * @input bone: color = #F4F1EA
 * @input lightMode: boolean = false
 */
const W = pencil.width;
const H = pencil.height;
const mood = pencil.input.mood || 'idle';
const ember = pencil.input.ember || '#FF5A36';
const bone = pencil.input.bone || '#F4F1EA';
const lightMode = pencil.input.lightMode === true;

const u = Math.min(W / 328, H / 96);
const ox = (W - 328 * u) / 2;
const oy = (H - 96 * u) / 2;
const px = (v) => ox + v * u;
const py = (v) => oy + v * u;
const s = (v) => v * u;

const nodes = [];
const glow = lightMode
	? undefined
	: [
			{
				type: 'shadow',
				shadowType: 'outer',
				color: ember + '88',
				offset: { x: 0, y: 0 },
				blur: Math.max(2, s(4))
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
				blur: Math.max(1.5, s(2.5))
			}
		];
const slabShadow = [
	{
		type: 'shadow',
		shadowType: 'outer',
		color: lightMode ? '#3A2C1F22' : '#00000077',
		offset: { x: 0, y: s(4) },
		blur: s(10)
	}
];

const bodyFill = lightMode ? '#EEEBE5' : '#202024';
const bodyStroke = lightMode ? '#C5C0B6' : '#34343C';
const recessFill = lightMode ? '#D8D3C9' : '#0D0D10';
const keyFill = lightMode ? '#F5F2EC' : '#2B2B31';
const keyActiveFill = lightMode ? '#E6D5CA' : '#18181C';
const keyStroke = lightMode ? '#C8C3B9' : '#3A3A42';
const iconMuted = lightMode ? '#605E58' : '#9E9B94';
const inkColor = lightMode ? '#1C1B19' : bone;
const browMuted = lightMode ? '#8E897F' : '#4A4A54';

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

// 1. TOP ARTICULATED EYEBROW RAIL (y: 2..16)
let browLD = 'M 2 7 L 48 7';
let browRD = 'M 2 7 L 48 7';
let browLColor = browMuted;
let browRColor = browMuted;
if (mood === 'hover_work') {
	browLD = 'M 2 9 L 48 4';
	browRD = 'M 2 4 L 48 9';
	browLColor = ember;
} else if (mood === 'hover_contact') {
	browLD = 'M 2 8 L 48 6';
	browRD = 'M 2 2 L 48 7';
	browRColor = ember;
} else if (mood === 'focused') {
	browLD = 'M 2 4 L 48 10';
	browRD = 'M 2 10 L 48 4';
	browLColor = ember;
	browRColor = ember;
} else if (mood === 'delighted' || mood === 'strum') {
	browLD = 'M 2 9 Q 25 1 48 9';
	browRD = 'M 2 9 Q 25 1 48 9';
	browLColor = ember;
	browRColor = ember;
} else if (mood === 'not_found') {
	browLD = 'M 2 10 L 48 3';
	browRD = 'M 2 3 L 48 10';
	browLColor = ember;
	browRColor = ember;
} else if (mood === 'pressed') {
	browLD = 'M 2 2 L 48 6';
	browRD = 'M 2 6 L 48 2';
	browLColor = ember;
	browRColor = ember;
} else if (mood === 'sleep') {
	browLD = 'M 6 9 L 44 9';
	browRD = 'M 6 9 L 44 9';
}

path(
	'Left Brow',
	8,
	2,
	50,
	12,
	[0, 0, 50, 12],
	browLD,
	null,
	browLColor,
	2.4,
	browLColor === ember ? softGlow : undefined
);
path(
	'Right Brow',
	270,
	2,
	50,
	12,
	[0, 0, 50, 12],
	browRD,
	null,
	browRColor,
	2.4,
	browRColor === ember ? softGlow : undefined
);

// Center HUD telemetry bar between the brows
rect('HUD Pip', 118, 6.5, 4, 4, mood === 'sleep' ? browMuted : ember, 1);
rect('HUD Bar 1', 126, 7.5, 36, 2, browMuted, 1);
rect('HUD Bar 2', 168, 7.5, 42, 2, lightMode ? '#605E58' : '#8E8C86', 1);

// 2. MAIN CHAMFERED DOCK SLAB (328 x 54 at y: 18)
path(
	'Dock Body',
	0,
	18,
	328,
	54,
	[0, 0, 328, 54],
	'M 8 0 L 320 0 L 328 8 L 328 46 L 320 54 L 8 54 L 0 46 L 0 8 Z',
	bodyFill,
	bodyStroke,
	1.2,
	slabShadow
);

// Helper: Flank Optical Eye Bay (52 x 44)
const drawFlankEye = (label, bx, by, side) => {
	rect(label + ' Bay', bx, by, 52, 44, recessFill, 5, undefined, bodyStroke, 1);
	const cx = bx + 26;
	const cy = by + 22;

	// Determine pupil offset based on convergence gaze toward middle keys!
	let gx = 0,
		gy = 0;
	if (mood === 'hover_work') {
		gx = side === 'L' ? 6 : -7;
		gy = 0;
	} else if (mood === 'hover_contact') {
		gx = side === 'L' ? 7 : -5;
		gy = 0;
	} else if (mood === 'pressed') {
		gx = side === 'L' ? 4 : -4;
		gy = 3;
	} else if (mood === 'loading') {
		gx = side === 'L' ? 5 : 5;
		gy = -3;
	} else if (mood === 'not_found') {
		gx = side === 'L' ? -5 : 5;
		gy = -3;
	}

	if (mood === 'delighted') {
		path(
			label + ' Arch',
			cx - 12,
			cy - 7,
			24,
			14,
			[0, 0, 24, 14],
			'M 2 11 L 12 2 L 22 11',
			null,
			inkColor,
			3.2
		);
		rect(label + ' Pip', cx - 4, cy + 8, 8, 2.5, ember, 1.2, glow);
	} else if (mood === 'sleep') {
		rect(label + ' Lid', cx - 13, cy - 1.5, 26, 3, browMuted, 1.5);
		rect(label + ' Glow', cx - 6, cy - 1.2, 12, 2.4, ember + 'AA', 1);
	} else if (mood === 'focused') {
		rect(label + ' Visor', cx - 13, cy - 4, 26, 8, inkColor, 2.2);
		rect(label + ' Lock', cx - 4 + gx, cy - 2, 8, 4, ember, 1, glow);
	} else if (mood === 'strum') {
		path(
			label + ' Star',
			cx - 10,
			cy - 10,
			20,
			20,
			[0, 0, 20, 20],
			'M 10 1 L 12.8 7.2 L 19 10 L 12.8 12.8 L 10 19 L 7.2 12.8 L 1 10 L 7.2 7.2 Z',
			ember,
			null,
			0,
			glow
		);
	} else if (mood === 'not_found') {
		path(
			label + ' X',
			cx - 8,
			cy - 8,
			16,
			16,
			[0, 0, 16, 16],
			'M 2 2 L 14 14 M 14 2 L 2 14',
			null,
			ember,
			2.8,
			glow
		);
	} else {
		// Expressive optical iris ring + tracking pupil
		rect(label + ' Iris', cx - 12, cy - 12, 24, 24, inkColor, 6);
		rect(label + ' Pupil', cx - 5 + gx * 0.7, cy - 5 + gy * 0.7, 10, 10, recessFill, 3);
		rect(label + ' Glint', cx - 1.5 + gx * 0.9, cy - 2.5 + gy * 0.8, 4, 4, ember, 1.5, glow);
	}
};

// Left Eye on far-left flank (x: 5..57) and Right Eye on far-right flank (x: 271..323)
drawFlankEye('Left Eye', 5, 23, 'L');
drawFlankEye('Right Eye', 271, 23, 'R');

// 3. FOUR MIDDLE NAVIGATION KEYS (Home, Work, About, Contact) bridged between the eyes (x: 65..263)
const navKeys = [
	{ name: 'Home', x: 65, icon: 'home' },
	{ name: 'Work', x: 115, icon: 'work' },
	{ name: 'About', x: 165, icon: 'about' },
	{ name: 'Contact', x: 215, icon: 'contact' }
];

navKeys.forEach((k, idx) => {
	const isActive =
		(mood === 'idle' && idx === 0) ||
		(mood === 'delighted' && idx === 1) ||
		(mood === 'focused' && idx === 1) ||
		(mood === 'strum' && idx === 2);
	const isHover =
		(mood === 'hover_work' && idx === 1) ||
		(mood === 'hover_contact' && idx === 3) ||
		(mood === 'loading' && idx === 1);
	const isPressed = mood === 'pressed' && idx === 1;
	const ky = isPressed ? 25.5 : 23;
	const fill = isActive || isPressed ? keyActiveFill : keyFill;
	const stroke = isHover || isActive || isPressed ? ember + '88' : keyStroke;

	rect('Key ' + k.name, k.x, ky, 46, 44, fill, 4, undefined, stroke, 1);

	// Subtle ember bottom indicator on active/pressed/hover key
	if (isActive || isPressed || isHover) {
		rect('Ind ' + k.name, k.x + 15, ky + 38, 16, 2.2, ember, 1, glow);
	}

	// Minimal geometric key icon
	const ic = isActive || isPressed || isHover ? (lightMode ? ember : bone) : iconMuted;
	const ix = k.x + 15,
		iy = ky + 13;
	if (k.icon === 'home') {
		path(
			'Icon Home',
			ix,
			iy,
			16,
			16,
			[0, 0, 16, 16],
			'M 2 8 L 8 2.5 L 14 8 M 4 7.5 L 4 13.5 L 12 13.5 L 12 7.5',
			null,
			ic,
			1.7
		);
	} else if (k.icon === 'work') {
		path(
			'Icon Work',
			ix,
			iy,
			16,
			16,
			[0, 0, 16, 16],
			'M 8 2 L 14 5.2 L 14 10.8 L 8 14 L 2 10.8 L 2 5.2 Z M 2 5.2 L 8 8.4 L 14 5.2 M 8 8.4 L 8 14',
			null,
			ic,
			1.5
		);
	} else if (k.icon === 'about') {
		ell('Icon Head', ix + 5, iy + 2, 6, 6, '#00000000', undefined, ic, 1.6);
		path(
			'Icon Body',
			ix,
			iy + 9,
			16,
			6,
			[0, 0, 16, 6],
			'M 2.5 5.5 C 3.5 1.5, 12.5 1.5, 13.5 5.5',
			null,
			ic,
			1.6
		);
	} else if (k.icon === 'contact') {
		rect('Icon Env', ix + 1, iy + 3, 14, 10, '#00000000', 1.5, undefined, ic, 1.6);
		path('Icon Flap', ix + 1, iy + 4, 14, 6, [0, 0, 14, 6], 'M 1 1 L 7 5 L 13 1', null, ic, 1.5);
	}
});

// 4. FULL-WIDTH ELASTIC EMBER MOUTH LIP (spans x: 36..292 at y: 76..94 underneath the dock!)
let mouthD = 'M 40 6 Q 164 14 288 6';
let mouthSw = 3.2;
let mouthColor = ember;

if (mood === 'idle') {
	mouthD = 'M 52 5 Q 164 13 276 5';
} else if (mood === 'hover_work') {
	// Lip lifts & dimples playfully right under the Work key (x ~ 138)
	mouthD = 'M 52 8 Q 112 12 138 3 Q 186 12 276 7';
} else if (mood === 'hover_contact') {
	// Asymmetric smirk rising under Contact key (x ~ 238)
	mouthD = 'M 56 10 Q 170 11 240 2 L 278 6';
} else if (mood === 'pressed') {
	// Keycap physically pushes down into the elastic ember lip at x ~ 138!
	mouthD = 'M 48 5 Q 108 5 138 15 Q 174 5 280 5';
} else if (mood === 'loading') {
	// Travelling sine-wave ember mouth
	mouthD = 'M 48 8 Q 78 2 108 8 T 168 8 T 228 8 T 280 8';
} else if (mood === 'delighted') {
	// Wide joyful glowing grin spanning the whole dock
	mouthD = 'M 36 3 Q 164 18 292 3';
	mouthSw = 3.8;
} else if (mood === 'focused') {
	// Taut horizontal precision line with center caliper notch
	mouthD = 'M 64 8 L 152 8 L 164 4 L 176 8 L 264 8';
	mouthSw = 2.8;
} else if (mood === 'not_found') {
	// Wide downturned ember frown
	mouthD = 'M 56 14 Q 164 2 272 14';
} else if (mood === 'sleep') {
	// Short, dim resting smile
	mouthD = 'M 124 8 Q 164 11 204 8';
	mouthColor = ember + '88';
	mouthSw = 2.4;
} else if (mood === 'strum') {
	// Plucked synth guitar-string ripple!
	mouthD = 'M 36 8 L 76 3 L 116 14 L 164 2 L 212 14 L 252 3 L 292 8';
	mouthSw = 3.4;
}

path(
	'Elastic Ember Mouth',
	0,
	75,
	328,
	19,
	[0, 0, 328, 19],
	mouthD,
	null,
	mouthColor,
	mouthSw,
	glow
);

// Anchor end-caps where the elastic ember filament mounts into the dock chassis
if (mood !== 'sleep') {
	ell('Lip Anchor L', 34, 79, 4.5, 4.5, ember, softGlow);
	ell('Lip Anchor R', 289.5, 79, 4.5, 4.5, ember, softGlow);
}

return nodes;
