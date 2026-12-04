precision highp float;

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
 * @label Amount
 * @default 1.0
 * @range 0, 2
 */
uniform float u_amount;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(7.1, 3.7);
    a *= 0.5;
  }
  return v;
}

/* Stipple: tiny printed dots on a 3px lattice, density set by a slow
   breathing fbm field. The cursor clears dots around it. */
void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 cell = floor(p / 3.0);
  vec2 local = fract(p / 3.0) - 0.5;
  vec2 jitter = vec2(hash(cell), hash(cell + 9.1)) - 0.5;
  float field = fbm(cell * 0.03 + vec2(u_time * 0.03, -u_time * 0.02));
  float density = smoothstep(0.25, 0.8, field) * 0.55 + 0.08;
  if (length(u_mouse) > 1.0) {
    float d = distance(p, u_mouse);
    density *= smoothstep(30.0, 120.0, d);
  }
  float on = step(hash(cell + 3.3), density);
  float dotMask = on * smoothstep(0.42, 0.22, length(local - jitter * 0.3));
  vec3 col = u_ground + vec3(1.0, 0.96, 0.9) * dotMask * 0.11 * u_amount;
  gl_FragColor = vec4(col, 1.0);
}
