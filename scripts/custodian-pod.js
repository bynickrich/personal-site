/**
 * @schema 2.11
 * @input mood: enum("docked","inspect","code","excited","dizzy","guide","search","happy","empty_cradle","peel") = "docked"
 * @input ember: color = #FF5A36
 * @input bone: color = #F4F1EA
 * @input body: color = #1C1C21
 * @input recess: color = #0B0B0D
 * @input undocked: boolean = false
 */
const W = pencil.width;
const H = pencil.height;
const mood = pencil.input.mood || 'docked';
const ember = pencil.input.ember || '#FF5A36';
const bone = pencil.input.bone || '#F4F1EA';
const body = pencil.input.body || '#1C1C21';
const recess = pencil.input.recess || '#0B0B0D';
const undocked = pencil.input.undocked === true;

const u = Math.min(W / 68, H / 44);
const ox = (W - 68 * u) / 2;
const oy = (H - 44 * u) / 2;
const px = (v) => ox + v * u;
const py = (v) => oy + v * u;
const s = (v) => v * u;

const nodes = [];
const emberGlow = [
	{
		type: 'shadow',
		shadowType: 'outer',
		color: ember + '77',
		offset: { x: 0, y: 0 },
		blur: Math.max(2, s(3.5))
	}
];
const boneGlow = [
	{
		type: 'shadow',
		shadowType: 'outer',
		color: bone + '33',
		offset: { x: 0, y: 0 },
		blur: Math.max(1.5, s(2))
	}
];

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
		n.strokeWidth = s(sw || 1.5);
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

if (mood === 'empty_cradle') {
	// Empty magnetic dock bay with 3 brass/ember pogo pins + alignment rails
	rect(
		'Cradle Bed',
		2,
		2,
		64,
		40,
		recess,
		4,
		[{ type: 'shadow', shadowType: 'inner', color: '#000000CC', offset: { x: 0, y: 2 }, blur: 5 }],
		'#2C2C32',
		1
	);
	// Dashed outline showing absent pod
	const dash = {
		type: 'rectangle',
		name: 'Absent Outline',
		x: px(8),
		y: py(7),
		width: s(52),
		height: s(30),
		cornerRadius: s(3),
		stroke: ember + '66',
		strokeWidth: s(1),
		strokeDash: [s(3), s(2.5)]
	};
	nodes.push(dash);
	// 3 pogo charging pins in center
	ell('Pogo Pin L', 24.5, 20, 3.2, 3.2, '#3A3834', undefined, ember + '99', 0.8);
	ell('Pogo Pin C', 32.4, 20, 3.2, 3.2, ember, emberGlow);
	ell('Pogo Pin R', 40.3, 20, 3.2, 3.2, '#3A3834', undefined, ember + '99', 0.8);
	// Bottom rail notch
	rect('Recall Bar', 24, 36.5, 20, 1.8, ember + '88', 0.9, emberGlow);
	return nodes;
}

// Physical chamfered Custodian Pod chassis (distinct octagonal/chamfered hardware puck)
if (undocked) {
	path(
		'Pod Chassis',
		1,
		1,
		66,
		42,
		[0, 0, 66, 42],
		'M 8 0 L 58 0 L 66 8 L 66 34 L 58 42 L 8 42 L 0 34 L 0 8 Z',
		body,
		'#44444C',
		1.4,
		[
			{
				type: 'shadow',
				shadowType: 'outer',
				color: '#00000099',
				offset: { x: 0, y: s(4) },
				blur: s(10)
			},
			{
				type: 'shadow',
				shadowType: 'outer',
				color: ember + '30',
				offset: { x: 0, y: 0 },
				blur: s(10)
			}
		]
	);
	// Inner recessed visor glass
	path(
		'Visor Glass',
		5,
		5,
		58,
		34,
		[0, 0, 58, 34],
		'M 5 0 L 53 0 L 58 5 L 58 29 L 53 34 L 5 34 L 0 29 L 0 5 Z',
		recess,
		'#2A2A32',
		1
	);
	// Top antenna/grip ridge pip
	rect('Top Grip', 27, 2.2, 14, 1.8, ember, 0.9, emberGlow);
} else {
	// Seated inside dock bay
	rect('Seated Glass', 3, 3, 62, 38, recess, 3.5, undefined, '#26262C', 1);
	rect('Seated Top Seam', 27, 4.5, 14, 1.4, '#3A3834', 0.7);
}

// Twin binocular shutter housings (subtle dark rings behind eyes—original hardware motif)
rect('Left Housing', 13, 10, 17, 17, '#131317', 4, undefined, '#26262E', 0.8);
rect('Right Housing', 38, 10, 17, 17, '#131317', 4, undefined, '#26262E', 0.8);

if (mood === 'docked') {
	// Calm resting twin optical irises + ember status smile
	rect('Left Eye', 16.5, 13.5, 10, 10, bone, 2.5, boneGlow);
	rect('Left Pupil', 20, 16.5, 3, 3, recess, 0.8);
	rect('Right Eye', 41.5, 13.5, 10, 10, bone, 2.5, boneGlow);
	rect('Right Pupil', 45, 16.5, 3, 3, recess, 0.8);
	rect('Mouth Bar', 26, 31.5, 16, 2.5, ember, 1.2, emberGlow);
	rect('Mouth End L', 23.5, 30, 2.5, 2.2, ember, 0.9, emberGlow);
	rect('Mouth End R', 42, 30, 2.5, 2.2, ember, 0.9, emberGlow);
} else if (mood === 'inspect') {
	// Perched on project card: left eye magnifying reticle, right eye squinted caliper
	ell('Reticle Outer', 15.5, 12.5, 12, 12, '#00000000', emberGlow, ember, 2);
	ell('Reticle Core', 19.5, 16.5, 4, 4, bone, boneGlow);
	rect('Right Squint', 40.5, 16.5, 12, 4.5, bone, 1.6, boneGlow);
	rect('Right Brow', 40, 12.5, 13, 2, ember, 1, emberGlow);
	// Telemetry caliper mouth
	rect('Caliper Line', 23, 31.5, 22, 2, ember, 1, emberGlow);
	rect('Caliper Tick L', 23, 29.5, 2, 5.5, ember, 0.8);
	rect('Caliper Tick R', 43, 29.5, 2, 5.5, ember, 0.8);
} else if (mood === 'code') {
	// Inspecting code block: curly-brace eyes { } + ember underscore cursor
	path(
		'Brace L',
		17,
		12.5,
		9,
		12,
		[0, 0, 9, 12],
		'M 7 1 L 4 1 L 4 4.5 L 1.5 6 L 4 7.5 L 4 11 L 7 11',
		null,
		bone,
		2.2,
		boneGlow
	);
	path(
		'Brace R',
		42,
		12.5,
		9,
		12,
		[0, 0, 9, 12],
		'M 2 1 L 5 1 L 5 4.5 L 7.5 6 L 5 7.5 L 5 11 L 2 11',
		null,
		bone,
		2.2,
		boneGlow
	);
	rect('Prompt Cursor', 27, 31.5, 14, 2.6, ember, 1, emberGlow);
} else if (mood === 'excited' || mood === 'peel') {
	// Being dragged / hovering shader: bright ember starburst irises + open delighted bracket
	path(
		'Star L',
		16,
		13,
		11,
		11,
		[0, 0, 11, 11],
		'M 5.5 0.5 L 7.2 3.8 L 10.5 5.5 L 7.2 7.2 L 5.5 10.5 L 3.8 7.2 L 0.5 5.5 L 3.8 3.8 Z',
		ember,
		null,
		0,
		emberGlow
	);
	path(
		'Star R',
		41,
		13,
		11,
		11,
		[0, 0, 11, 11],
		'M 5.5 0.5 L 7.2 3.8 L 10.5 5.5 L 7.2 7.2 L 5.5 10.5 L 3.8 7.2 L 0.5 5.5 L 3.8 3.8 Z',
		ember,
		null,
		0,
		emberGlow
	);
	path(
		'Open Smile',
		25,
		29.5,
		18,
		6.5,
		[0, 0, 18, 6.5],
		'M 1.5 1.5 L 4 5 L 14 5 L 16.5 1.5 Z',
		ember,
		ember,
		1.5,
		emberGlow
	);
} else if (mood === 'dizzy') {
	// Flung fast across viewport: asymmetric spinning X + O eyes + wavy mouth
	path('X Eye', 17, 14, 9, 9, [0, 0, 9, 9], 'M 1 1 L 8 8 M 8 1 L 1 8', null, bone, 2.4, boneGlow);
	ell('Spin Ring', 41.5, 13.5, 10, 10, '#00000000', emberGlow, ember, 2.2);
	ell('Spin Dot', 45.5, 16, 3, 3, bone);
	path(
		'Wave Mouth',
		24,
		30,
		20,
		5,
		[0, 0, 20, 5],
		'M 1 3.5 L 5.5 1 L 10 4 L 14.5 1 L 19 3.5',
		null,
		ember,
		2.2,
		emberGlow
	);
} else if (mood === 'guide') {
	// Guided Tour ("Look Here"): right-pointing chevron eye + warm visor eye + beckoning smirk
	rect('Guide Eye L', 17.5, 13.5, 9.5, 10, bone, 2.2, boneGlow);
	rect('Guide Glint L', 23.5, 16, 2.5, 2.5, ember, 0.8);
	path(
		'Arrow Eye R',
		41,
		13.5,
		11,
		10,
		[0, 0, 11, 10],
		'M 2 1.5 L 9 5 L 2 8.5',
		null,
		ember,
		2.6,
		emberGlow
	);
	path(
		'Guide Smirk',
		25,
		30,
		19,
		5.5,
		[0, 0, 19, 5.5],
		'M 1.5 4 L 13 4 L 17.5 1.2',
		null,
		ember,
		2.3,
		emberGlow
	);
} else if (mood === 'search') {
	// 404 / Dead link: searching twin high-beam eyes looking up-right + confused flat mouth
	rect('Beam L', 17, 12.5, 10, 8.5, bone, 2, boneGlow);
	rect('Beam R', 42, 12.5, 10, 8.5, bone, 2, boneGlow);
	rect('Pupil L', 23, 13.5, 2.8, 2.8, ember, 0.8);
	rect('Pupil R', 48, 13.5, 2.8, 2.8, ember, 0.8);
	path(
		'Confused',
		26,
		30.5,
		16,
		5,
		[0, 0, 16, 5],
		'M 1.5 3.8 L 5 1.5 L 11 1.5 L 14.5 3.8',
		null,
		ember,
		2.2,
		emberGlow
	);
} else if (mood === 'happy') {
	// Snapped home / warm bio greeting: crisp chevron eyes + cheek pips + wide smile
	path(
		'Happy L',
		16,
		14.5,
		11,
		7.5,
		[0, 0, 11, 7.5],
		'M 1.2 6 L 5.5 1.5 L 9.8 6',
		null,
		bone,
		2.5,
		boneGlow
	);
	path(
		'Happy R',
		41,
		14.5,
		11,
		7.5,
		[0, 0, 11, 7.5],
		'M 1.2 6 L 5.5 1.5 L 9.8 6',
		null,
		bone,
		2.5,
		boneGlow
	);
	rect('Cheek L', 11.5, 24.5, 3.2, 1.8, ember, 0.9, emberGlow);
	rect('Cheek R', 53.3, 24.5, 3.2, 1.8, ember, 0.9, emberGlow);
	path(
		'Happy Mouth',
		24,
		29,
		20,
		6.5,
		[0, 0, 20, 6.5],
		'M 1.5 1.5 L 5.5 5 L 14.5 5 L 18.5 1.5',
		null,
		ember,
		2.4,
		emberGlow
	);
}

return nodes;
