/**
 * @schema 2.11
 * @input total: number = 9
 * @input done: number = 5
 * @input gap: number = 4
 * @input slant: number = 4
 * @input on: string = "$color-text"
 * @input current: string = "$color-ember"
 * @input off: string = "$gc-rule"
 */
const n = Math.max(1, Math.round(pencil.input.total)),
	k = Math.round(pencil.input.done),
	g = pencil.input.gap,
	s = pencil.input.slant,
	h = pencil.height;
const w = (pencil.width - s - g * (n - 1)) / n,
	out = [];
for (let i = 0; i < n; i++) {
	const x = i * (w + g);
	const st = i < k - 1 ? 'on' : i === k - 1 ? 'current' : 'off';
	const node = {
		type: 'path',
		name: 'Lap ' + (i + 1),
		x,
		y: 0,
		width: w + s,
		height: h,
		viewBox: [0, 0, w + s, h],
		geometry: 'M' + s + ' 0H' + (w + s) + 'L' + w + ' ' + h + 'H0Z'
	};
	if (st === 'off') {
		node.stroke = pencil.input.off;
		node.strokeWidth = 1;
		node.strokeAlignment = 'inner';
	} else node.fill = st === 'on' ? pencil.input.on : pencil.input.current;
	out.push(node);
}
return out;
