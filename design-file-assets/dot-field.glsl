precision highp float;

/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/** @mouse */
uniform vec2 u_mouse;

/**
 * @label Dot
 * @color
 * @default #F4F1EA
 */
uniform vec3 u_dot;

/**
 * @label Accent
 * @color
 * @default #FF5A36
 */
uniform vec3 u_accent;

/**
 * @label Spacing
 * @default 18
 * @range 8, 48
 */
uniform float u_gap;

/**
 * @label Reach
 * @default 140
 * @range 40, 400
 */
uniform float u_reach;

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 id = floor(frag / u_gap);
  vec2 center = (id + 0.5) * u_gap;
  vec2 local = frag - center;

  vec2 focus;
  if (length(u_mouse) > 1.0) {
    focus = u_mouse;
  } else {
    float t = u_time * 0.35;
    focus = u_resolution * vec2(0.5 + 0.32 * cos(t), 0.5 + 0.28 * sin(t * 1.3));
  }

  float d = distance(center, focus);
  float k = max(0.0, 1.0 - d / u_reach);
  k = k * k * (3.0 - 2.0 * k);

  float radius = 0.9 + k * u_gap * 0.22;
  float mask = smoothstep(radius + 0.8, radius - 0.6, length(local));

  vec3 col = mix(u_dot, u_accent, k);
  float a = mask * (0.12 + 0.75 * k);
  gl_FragColor = vec4(col * a, a);
}
