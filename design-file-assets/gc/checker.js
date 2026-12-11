/**
 * @schema 2.11
 * @input cell: number = 8
 * @input rows: number = 2
 * @input a: string = "$color-ember"
 */
const c = pencil.input.cell,
	r = Math.max(1, Math.round(pencil.input.rows)),
	n = Math.floor(pencil.width / c),
	out = [];
for (let y = 0; y < r; y++)
	for (let x = 0; x < n; x++)
		if ((x + y) % 2 === 0)
			out.push({
				type: 'rectangle',
				name: 'Check',
				x: x * c,
				y: y * c,
				width: c,
				height: c,
				fill: pencil.input.a
			});
return out;
