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
 * @default #07110A
 */
uniform vec3 u_ground;

/**
 * @label Phosphor
 * @color
 * @default #39FF88
 */
uniform vec3 u_phosphor;

/**
 * @label Scanline Strength
 * @default 0.35
 * @range 0, 1
 */
uniform float u_scan;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 c = uv - 0.5;

  float scan = 0.5 + 0.5 * sin(gl_FragCoord.y * 3.14159);
  float band = smoothstep(0.0, 0.25, 1.0 - abs(fract(uv.y * 0.6 - u_time * 0.07) - 0.5) * 2.0);
  float flick = 0.97 + 0.03 * sin(u_time * 60.0);

  float vig = smoothstep(0.95, 0.25, length(c * vec2(1.0, 1.25)));

  vec2 m = u_mouse / u_resolution;
  float glow = smoothstep(0.45, 0.0, distance(uv, m));

  vec3 col = u_ground;
  col += u_phosphor * 0.07 * vig;
  col += u_phosphor * 0.04 * band;
  col += u_phosphor * 0.10 * glow;
  col *= 1.0 - u_scan * scan * 0.25;
  col *= flick * (0.55 + 0.45 * vig);
  col += (hash(gl_FragCoord.xy + floor(u_time * 30.0)) - 0.5) * 0.05;

  gl_FragColor = vec4(col, 1.0);
}
