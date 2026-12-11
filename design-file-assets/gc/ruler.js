/**
 * @schema 2.11
 * @input marks: string = "34,96,144,192,240,306"
 * @input current: number = 96
 * @input progress: number = 0
 * @input tick: string = "$gc-tick"
 * @input mark: string = "$gc-rule"
 * @input ember: string = "$color-ember"
 */
const out = [],
	w = pencil.width;
for (let x = 0; x <= w; x += 4)
	out.push({
		type: 'rectangle',
		name: 'Tick',
		x,
		y: 0,
		width: 1,
		height: 2,
		fill: pencil.input.tick
	});
for (const s of String(pencil.input.marks).split(',')) {
	const x = parseFloat(s);
	if (!isNaN(x))
		out.push({
			type: 'rectangle',
			name: 'Key Mark',
			x: x - 0.5,
			y: 0,
			width: 1,
			height: 4,
			fill: pencil.input.mark
		});
}
const p = Math.max(0, Math.min(100, pencil.input.progress));
if (p > 0)
	out.push({
		type: 'rectangle',
		name: 'Progress',
		x: 0,
		y: 0,
		width: (w * p) / 100,
		height: 2,
		fill: pencil.input.ember
	});
if (pencil.input.current >= 0)
	out.push({
		type: 'rectangle',
		name: 'Current Notch',
		x: pencil.input.current - 1,
		y: 0,
		width: 2,
		height: 6,
		fill: pencil.input.ember
	});
return out;
