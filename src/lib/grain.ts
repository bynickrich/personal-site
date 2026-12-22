import type { Attachment } from 'svelte/attachments';

/*
 * Page grain, ported from the Pencil grain-fx.glsl shader: the same hash, the
 * same 1.8× cell scale in device pixels and the same red/blue chroma split. The
 * shader ran per frame over the whole object; here the noise renders once into a
 * tile that lies over the whole page with `mix-blend-mode: overlay`.
 * Overlay changes darker pixels less, which stands in for the shader's
 * luminance weighting.
 */
const TILE = 256; // device pixels
const SPREAD = 0.5; // grey range around 0.5 in the tile
const STRENGTH = 0.45; // tile alpha: how strongly overlay applies (u_amount stand-in)

const fract = (value: number): number => value - Math.floor(value);

/* GLSL `hash(vec2)` from grain-fx.glsl. */
const hash = (x: number, y: number): number => {
	let a = fract(x * 0.1031);
	let b = fract(y * 0.1031);
	let c = fract(x * 0.1031);
	const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
	a += d;
	b += d;
	c += d;
	return fract((a + b) * c);
};

const renderTile = (): Promise<Blob | null> => {
	const canvas = document.createElement('canvas');
	canvas.width = TILE;
	canvas.height = TILE;
	const context = canvas.getContext('2d');
	if (!context) return Promise.resolve(null);

	const image = context.createImageData(TILE, TILE);
	const alpha = Math.round(STRENGTH * 255);
	for (let y = 0; y < TILE; y++) {
		for (let x = 0; x < TILE; x++) {
			/* gl_FragCoord is the pixel centre; grain-fx samples floor(coord * 1.8). */
			const gx = Math.floor((x + 0.5) * 1.8);
			const gy = Math.floor((y + 0.5) * 1.8);
			const n = hash(gx, gy) - 0.5;
			const n2 = hash(gx + 17, gy + 17) - 0.5;
			const i = (y * TILE + x) * 4;
			image.data[i] = (0.5 + (n + n2 * 0.08) * SPREAD) * 255;
			image.data[i + 1] = (0.5 + n * SPREAD) * 255;
			image.data[i + 2] = (0.5 + (n - n2 * 0.08) * SPREAD) * 255;
			image.data[i + 3] = alpha;
		}
	}
	context.putImageData(image, 0, 0);
	return new Promise((resolve) => canvas.toBlob(resolve));
};

/**
 * Renders the tile once the page is idle and exposes it to CSS on the element as
 * `--grain` (an image) and `--grain-size` (one device pixel per tile pixel).
 * The root layout applies it to <html>, so every overlay can use it. Nothing
 * shows before then; the page is complete without it. The size follows
 * devicePixelRatio (zoom, moving to another display).
 */
export const grain: Attachment<HTMLElement> = (node) => {
	let url: string | null = null;
	let cancelled = false;
	let dprQuery: MediaQueryList | null = null;

	const fitToDevicePixels = (): void => {
		const dpr = window.devicePixelRatio || 1;
		node.style.setProperty('--grain-size', `${TILE / dpr}px`);
		/* A resolution query only fires once, when that exact ratio stops matching. */
		dprQuery?.removeEventListener('change', fitToDevicePixels);
		dprQuery = window.matchMedia(`(resolution: ${dpr}dppx)`);
		dprQuery.addEventListener('change', fitToDevicePixels);
	};

	const apply = async (): Promise<void> => {
		const blob = await renderTile();
		if (!blob || cancelled) return;
		url = URL.createObjectURL(blob);
		node.style.setProperty('--grain', `url(${url})`);
		fitToDevicePixels();
	};

	const idle =
		window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1));
	const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
	const handle = idle(() => void apply());

	return () => {
		cancelled = true;
		cancelIdle(handle);
		dprQuery?.removeEventListener('change', fitToDevicePixels);
		if (url) URL.revokeObjectURL(url);
		node.style.removeProperty('--grain');
		node.style.removeProperty('--grain-size');
	};
};

const FPS = 18;

/**
 * The Figma shader redraws its noise 18 times a second. Jumping the tile somewhere new each time looks
 * the same and costs one composited layer. Needs an element at least one tile bigger than what it covers.
 */
export const boil: Attachment<HTMLElement> = (node) => {
	const still = window.matchMedia('(prefers-reduced-motion: reduce)');
	/* Whole pixels, so the grain stays crisp. */
	const jumps = Array.from({ length: FPS }, (_, frame) => ({
		translate: `${-Math.floor(hash(frame, 7) * TILE)}px ${-Math.floor(hash(frame, 91) * TILE)}px`,
		easing: 'steps(1, end)'
	}));
	const animation = node.animate([...jumps, jumps[0]], { duration: 1000, iterations: Infinity });
	const follow = (): void => (still.matches ? animation.cancel() : animation.play());
	follow();
	still.addEventListener('change', follow);
	return () => {
		still.removeEventListener('change', follow);
		animation.cancel();
	};
};
