/**
 * @schema 2.11
 * @input mood: enum("idle","blink","look","thinking","happy","surprised","sad") = "idle"
 * @input pitch: number = 4
 * @input dot: number = 3
 * @input bone: string = "$color-text"
 * @input ember: string = "$color-ember"
 * @input dim: string = "$gc-rule"
 * @input off: string = "$gc-dot-off"
 * @input showOff: boolean = true
 */
const M = {
	idle: [
		'...............',
		'.ooo.......ooo.',
		'...o.......o...',
		'...............',
		'...............',
		'....eeeeeee....',
		'...............'
	],
	blink: [
		'...............',
		'...............',
		'.ooo.......ooo.',
		'...............',
		'...............',
		'....eeeeeee....',
		'...............'
	],
	look: [
		'...............',
		'...oo.......ooo',
		'....o.........o',
		'...............',
		'...............',
		'......eeeeee...',
		'...............'
	],
	thinking: [
		'..ooo.....ooo..',
		'....o.......o..',
		'...............',
		'.............d.',
		'............e..',
		'.....eeeee.e...',
		'...............'
	],
	happy: [
		'...............',
		'..o.........o..',
		'.o.o.......o.o.',
		'...............',
		'....e.....e....',
		'.....eeeee.....',
		'...............'
	],
	surprised: [
		'...............',
		'.oo.........oo.',
		'.oo.........oo.',
		'...............',
		'......eee......',
		'......e.e......',
		'......eee......'
	],
	sad: [
		'...............',
		'...o.......o...',
		'.oo.........oo.',
		'...............',
		'...............',
		'.....eeeee.....',
		'....e.....e....'
	]
};
const g = M[pencil.input.mood] || M.idle,
	p = pencil.input.pitch,
	d = pencil.input.dot;
const col = {
	o: pencil.input.bone,
	e: pencil.input.ember,
	d: pencil.input.dim,
	'.': pencil.input.off
};
const out = [];
for (let r = 0; r < 7; r++)
	for (let c = 0; c < 15; c++) {
		const k = g[r][c];
		if (k === '.' && !pencil.input.showOff) continue;
		out.push({
			type: 'rectangle',
			name: (k === '.' ? 'Off' : 'Lit') + ' ' + c + ',' + r,
			x: c * p,
			y: r * p,
			width: d,
			height: d,
			fill: col[k]
		});
	}
return out;
