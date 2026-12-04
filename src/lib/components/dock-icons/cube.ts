import { settings } from '#lib/components/dock/settings.svelte.js';

type Vec3 = [number, number, number];

const RAD = Math.PI / 180;
const TILT = 35.264 * RAD; // isometric tilt
const SCALE = 5.8; // fits the 24×24 viewBox

const FACES: ReadonlyArray<readonly [readonly number[], Vec3]> = [
	[
		[1, 3, 7, 5],
		[1, 0, 0]
	],
	[
		[0, 4, 6, 2],
		[-1, 0, 0]
	],
	[
		[2, 6, 7, 3],
		[0, 1, 0]
	],
	[
		[0, 1, 5, 4],
		[0, -1, 0]
	],
	[
		[4, 5, 7, 6],
		[0, 0, 1]
	],
	[
		[0, 2, 3, 1],
		[0, 0, -1]
	]
];

const rotate = ([x, y, z]: Vec3, a: number): Vec3 => {
	const x1 = x * Math.cos(a) + z * Math.sin(a);
	const z1 = -x * Math.sin(a) + z * Math.cos(a);
	return [x1, y * Math.cos(TILT) - z1 * Math.sin(TILT), y * Math.sin(TILT) + z1 * Math.cos(TILT)];
};

/** SVG path for an isometric cube turned `deg` degrees on its vertical axis. */
export const cubePath = (deg: number): string => {
	const a = (deg + 45) * RAD;
	const verts = Array.from({ length: 8 }, (_, i) =>
		rotate([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1], a)
	);
	return FACES.filter(([, n]) => rotate(n, a)[2] > 1e-4)
		.map(
			([face]) =>
				'M' +
				face
					.map((i) => {
						const [x, y] = verts[i] ?? [0, 0, 0];
						return `${(12 + SCALE * x).toFixed(2)} ${(12 - SCALE * y).toFixed(2)}`;
					})
					.join('L') +
				'Z'
		)
		.join('');
};

export interface CubeSpin {
	on: () => void;
	off: () => void;
	destroy: () => void;
}

interface SpinOptions {
	stiffness?: number;
	damping?: number;
	exitMs?: number;
}

/**
 * Drives the Work cube: a softer spring than the CSS one (140/19, about 0.6s
 * and a slight lock-in overshoot) to the next full turn on enter, and on exit
 * an ease-out to the nearest quarter turn (which looks identical to rest).
 */
export const createCubeSpin = (
	draw: (d: string) => void,
	{ stiffness = 140, damping = 19, exitMs = 160 }: SpinOptions = {}
): CubeSpin => {
	/* The dock's Reduce motion switch, which falls back to the system setting. */
	const reduced = (): boolean => settings.reduceMotion;
	let x = 0;
	let v = 0;
	let target = 0;
	let mode: 'idle' | 'spring' | 'tween' = 'idle';
	let tween = { from: 0, to: 0, t: 0 };
	let raf = 0;
	let last = 0;

	const loop = (now: number): void => {
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;

		if (mode === 'spring') {
			const steps = Math.max(1, Math.ceil(dt * 480));
			const h = dt / steps;
			for (let i = 0; i < steps; i++) {
				v += (-stiffness * (x - target) - damping * v) * h;
				x += v * h;
			}
			if (Math.abs(x - target) < 0.05 && Math.abs(v) < 0.5) {
				x = target;
				v = 0;
				mode = 'idle';
			}
		} else if (mode === 'tween') {
			tween.t += dt / (exitMs / 1000);
			const p = Math.min(1, tween.t);
			x = tween.from + (tween.to - tween.from) * (1 - (1 - p) ** 3);
			if (p >= 1) {
				x = 0;
				mode = 'idle';
			}
		}

		draw(cubePath(x));
		raf = mode === 'idle' ? 0 : requestAnimationFrame(loop);
	};

	const kick = (): void => {
		if (raf) return;
		last = performance.now();
		raf = requestAnimationFrame(loop);
	};

	return {
		on: () => {
			if (reduced()) return;
			target = (Math.floor(x / 360 + 1e-6) + 1) * 360;
			mode = 'spring';
			kick();
		},
		off: () => {
			v = 0;
			if (reduced()) {
				x = 0;
				mode = 'idle';
				draw(cubePath(0));
				return;
			}
			tween = { from: x, to: Math.round(x / 90) * 90, t: 0 };
			mode = 'tween';
			kick();
		},
		destroy: () => cancelAnimationFrame(raf)
	};
};
