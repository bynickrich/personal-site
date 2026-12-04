export interface SpringEasing {
	/** CSS `linear()` easing that traces the spring, overshoot included. */
	easing: string;
	/** Time until the spring settles, in ms. Use it as the transition duration. */
	durationMs: number;
}

/**
 * Turns a physical spring (mass 1) into a CSS easing curve.
 * 380/26 gives ζ ≈ 0.67: about 6% overshoot, visually settled by ~320ms.
 */
export const springEasing = (stiffness: number, damping: number, samples = 60): SpringEasing => {
	const dt = 1 / 2000;
	const points: number[] = [0];
	let x = 0;
	let v = 0;
	let t = 0;
	let still = 0;

	while (t < 3) {
		const a = -stiffness * (x - 1) - damping * v;
		v += a * dt;
		x += v * dt;
		t += dt;
		points.push(x);
		if (Math.abs(x - 1) < 5e-4 && Math.abs(v) < 5e-3) {
			if (++still > 40) break;
		} else {
			still = 0;
		}
	}

	const stops: number[] = [];
	for (let i = 0; i <= samples; i++) {
		const p = points[Math.round((i / samples) * (points.length - 1))] ?? 1;
		stops.push(i === samples ? 1 : Number(p.toFixed(4)));
	}

	return { easing: `linear(${stops.join(', ')})`, durationMs: Math.round(t * 1000) };
};
