precision mediump float;

/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/** @mouse */
uniform vec2 u_mouse;

/**
 * @label Ground
 * @color
 * @default #0E0E10
 */
uniform vec3 u_ground;

/**
 * @label Accent
 * @color
 * @default #FF5A36
 */
uniform vec3 u_accent;

/**
 * @label Grain
 * @default 0.07
 * @range 0, 0.3
 */
uniform float u_grain;

/**
 * @label Dot Grid Size
 * @default 28
 * @range 8, 64
 */
uniform float u_dots;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 st = vec2(uv.x * aspect, uv.y);

  float t = u_time * 0.08;
  float n = noise(st * 1.6 + vec2(t, -t)) * 0.6 + noise(st * 3.4 - vec2(t * 1.5, t)) * 0.4;

  vec2 glow = vec2(0.82 * aspect, 0.22);
  float blob = smoothstep(0.75, 0.0, distance(st, glow) + (n - 0.5) * 0.35);

  vec2 m = u_mouse / u_resolution;
  float spot = smoothstep(0.35, 0.0, distance(st, vec2(m.x * aspect, m.y)));

  vec3 col = u_ground;
  col += u_accent * blob * 0.28;
  col += vec3(1.0) * spot * 0.07;

  vec2 cell = fract(gl_FragCoord.xy / u_dots) - 0.5;
  float dotMask = smoothstep(0.09, 0.03, length(cell));
  col += vec3(1.0) * dotMask * (0.05 + spot * 0.25);

  float g = hash(gl_FragCoord.xy + floor(u_time * 24.0));
  col += (g - 0.5) * u_grain;

  gl_FragColor = vec4(col, 1.0);
}
