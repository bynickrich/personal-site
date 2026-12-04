precision mediump float;

/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/** @mouse */
uniform vec2 u_mouse;

/**
 * @label Paper
 * @color
 * @default #E9EEF1
 */
uniform vec3 u_paper;

/**
 * @label Ink A
 * @color
 * @default #2F5BFF
 */
uniform vec3 u_inkA;

/**
 * @label Ink B
 * @color
 * @default #FF5C93
 */
uniform vec3 u_inkB;

/**
 * @label Dot Size
 * @default 9
 * @range 4, 24
 */
uniform float u_cell;

/**
 * @label Blob Center X
 * @default 0.78
 * @range 0, 1
 */
uniform float u_cx;

/**
 * @label Blob Center Y
 * @default 0.38
 * @range 0, 1
 */
uniform float u_cy;

/**
 * @label Blob Radius
 * @default 0.34
 * @range 0.05, 0.8
 */
uniform float u_radius;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float halftone(vec2 frag, float ang, float level) {
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 c = fract(rot * frag / u_cell) - 0.5;
  float rad = 0.62 * sqrt(clamp(level, 0.0, 1.0));
  return smoothstep(rad + 0.05, rad - 0.05, length(c));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 st = vec2(uv.x * aspect, uv.y);

  vec2 m = u_mouse / u_resolution;
  vec2 off = (length(u_mouse) > 0.5 ? (m - 0.5) : vec2(0.0)) * 0.03;
  vec2 drift = vec2(sin(u_time * 0.4), cos(u_time * 0.33)) * 0.004;

  float la = 1.0 - smoothstep(0.0, u_radius, distance(st, vec2(u_cx * aspect, u_cy)) + 0.02 * noise(st * 8.0));
  float lb = 1.0 - smoothstep(0.0, u_radius, distance(st + off + drift, vec2((u_cx - 0.08) * aspect, u_cy - 0.08)) + 0.02 * noise(st * 8.0 + 4.0));

  float a = halftone(gl_FragCoord.xy, 0.26, la * 1.2);
  float b = halftone(gl_FragCoord.xy, 1.31, lb * 1.2);

  vec3 col = u_paper;
  col -= (0.04 * noise(gl_FragCoord.xy * 0.9) + 0.03 * noise(gl_FragCoord.xy * 0.12));
  col *= mix(vec3(1.0), u_inkA, a * 0.92);
  col *= mix(vec3(1.0), u_inkB, b * 0.88);
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.04;

  gl_FragColor = vec4(col, 1.0);
}
