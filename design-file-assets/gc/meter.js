/**
 * @schema 2.11
 * @input value: number = 64
 * @input cells: number = 12
 * @input gap: number = 2
 * @input pixel: number = 2
 * @input on: string = "$color-text"
 * @input off: string = "$gc-dot-off"
 */
const n = Math.max(1, Math.round(pencil.input.cells)),
	g = pencil.input.gap,
	h = pencil.height;
const w = (pencil.width - g * (n - 1)) / n,
	v = (Math.max(0, Math.min(100, pencil.input.value)) / 100) * n;
const full = Math.floor(v),
	frac = v - full,
	px = pencil.input.pixel,
	out = [];
for (let i = 0; i < n; i++) {
	const x = i * (w + g);
	if (i < full) {
		out.push({
			type: 'rectangle',
			name: 'Cell On',
			x,
			y: 0,
			width: w,
			height: h,
			fill: pencil.input.on
		});
		continue;
	}
	out.push({
		type: 'rectangle',
		name: 'Cell Off',
		x,
		y: 0,
		width: w,
		height: h,
		fill: pencil.input.off
	});
	const dens =
		i === full ? Math.max(frac, 0.25) : i === full + 1 ? Math.max(frac - 0.5, 0) * 0.5 : 0;
	if (dens <= 0) continue;
	const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
	for (let yy = 0; yy < h; yy += px)
		for (let xx = 0; xx < w; xx += px) {
			const b = B[((yy / px) % 4) * 4 + ((xx / px) % 4)];
			if ((b + 0.5) / 16 < dens)
				out.push({
					type: 'rectangle',
					name: 'Dither',
					x: x + xx,
					y: yy,
					width: Math.min(px, w - xx),
					height: Math.min(px, h - yy),
					fill: pencil.input.on
				});
		}
}
return out;
