precision mediump float;

/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/** @mouse */
uniform vec2 u_mouse;

/**
 * @label Ink
 * @color
 * @default #F4F1EA
 */
uniform vec3 u_ink;

/**
 * @label Accent
 * @color
 * @default #FF5A36
 */
uniform vec3 u_accent;

/**
 * @label Dot Size
 * @default 14
 * @range 4, 32
 */
uniform float u_cell;

void main() {
  float s = min(u_resolution.x, u_resolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / s;
  float R = 0.46;
  float r = length(p);
  if (r > R) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 n = vec3(p / R, sqrt(max(0.0, 1.0 - (r / R) * (r / R))));

  vec2 m = (u_mouse - 0.5 * u_resolution) / s;
  vec2 idle = vec2(cos(u_time * 0.6), sin(u_time * 0.6)) * 0.35;
  vec2 lp = (length(m) > 0.001) ? m * 2.0 : idle;
  vec3 l = normalize(vec3(lp, 0.7));
  float diff = clamp(dot(n, l), 0.0, 1.0);

  float a = 0.785398;
  mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec2 g = rot * gl_FragCoord.xy / u_cell;
  vec2 c = fract(g) - 0.5;
  float radius = 0.08 + 0.46 * diff;
  float dotMask = smoothstep(radius + 0.04, radius - 0.04, length(c));

  float rim = pow(1.0 - n.z, 3.0);
  vec3 col = mix(u_ink, u_accent, clamp(rim * 1.4 + (1.0 - diff) * 0.15, 0.0, 1.0));

  gl_FragColor = vec4(col * dotMask, dotMask);
}
