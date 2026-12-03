import type { Attachment } from 'svelte/attachments';

import fragmentSource from './ember-light.frag?raw';

/* One triangle that covers the whole viewport; the fragment shader does the work. */
const vertexSource = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

/* Uniform values from the Pencil "Dock Light" node. Colors are sRGB 0–1. */
const uniforms = {
	u_ember: [1, 90 / 255, 54 / 255],
	u_hot: [1, 208 / 255, 184 / 255],
	u_deep: [200 / 255, 50 / 255, 26 / 255],
	u_len: 230,
	u_lineY: 0.5,
	u_intensity: 1,
	u_nodeW: 520
} as const;

const compile = (gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null => {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
	console.warn('[ember-light]', gl.getShaderInfoLog(shader));
	gl.deleteShader(shader);
	return null;
};

const createProgram = (gl: WebGLRenderingContext): WebGLProgram | null => {
	const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
	const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
	const program = gl.createProgram();
	if (!vertex || !fragment || !program) return null;

	gl.attachShader(program, vertex);
	gl.attachShader(program, fragment);
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	gl.useProgram(program);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const position = gl.getAttribLocation(program, 'a_position');
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	for (const [name, value] of Object.entries(uniforms)) {
		const location = gl.getUniformLocation(program, name);
		if (typeof value === 'number') gl.uniform1f(location, value);
		else gl.uniform3fv(location, value);
	}

	return program;
};

/**
 * Draws the ember underglow into a canvas with WebGL 1. The shader is static, so it
 * renders once and again only when the backing-store size changes (layout or
 * devicePixelRatio). There is no animation loop, so the GPU does nothing while idle.
 *
 * `onStatus(true)` fires after a successful draw so the caller can drop its CSS
 * fallback; `onStatus(false)` fires if the context is lost.
 */
export const emberLight =
	(onStatus: (drawn: boolean) => void): Attachment<HTMLCanvasElement> =>
	(canvas) => {
		const gl = canvas.getContext('webgl', {
			alpha: true,
			premultipliedAlpha: true,
			antialias: false,
			depth: false,
			stencil: false,
			powerPreference: 'low-power'
		});
		if (!gl) return;

		let program = createProgram(gl);
		let resolution = program ? gl.getUniformLocation(program, 'u_resolution') : null;

		const draw = (): void => {
			if (!program || gl.isContextLost()) return;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const width = Math.round(canvas.clientWidth * dpr);
			const height = Math.round(canvas.clientHeight * dpr);
			if (width === 0 || height === 0) return;

			canvas.width = width;
			canvas.height = height;
			gl.viewport(0, 0, width, height);
			gl.uniform2f(resolution, width, height);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			onStatus(true);
		};

		/* Fires once on observe (the first draw), then only if the canvas resizes. */
		const resizeObserver = new ResizeObserver(draw);
		resizeObserver.observe(canvas);

		/* Redraw when devicePixelRatio changes (zoom, moving to another display). */
		let dprQuery: MediaQueryList | undefined;
		const watchDpr = (): void => {
			dprQuery?.removeEventListener('change', onDprChange);
			dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
			dprQuery.addEventListener('change', onDprChange);
		};
		const onDprChange = (): void => {
			watchDpr();
			draw();
		};
		watchDpr();

		const onLost = (event: Event): void => {
			event.preventDefault();
			program = null;
			onStatus(false);
		};
		const onRestored = (): void => {
			program = createProgram(gl);
			resolution = program ? gl.getUniformLocation(program, 'u_resolution') : null;
			draw();
		};
		canvas.addEventListener('webglcontextlost', onLost);
		canvas.addEventListener('webglcontextrestored', onRestored);

		return () => {
			resizeObserver.disconnect();
			dprQuery?.removeEventListener('change', onDprChange);
			canvas.removeEventListener('webglcontextlost', onLost);
			canvas.removeEventListener('webglcontextrestored', onRestored);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		};
	};
