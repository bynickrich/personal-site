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

/* Lens: the sheet is quiet; a soft circle of coarser, brighter grain
   follows the cursor (or drifts in a slow loop at rest), like a loupe. */
void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 focus = length(u_mouse) > 1.0 ? u_mouse
    : u_resolution * vec2(0.5 + 0.3 * cos(u_time * 0.2), 0.5 + 0.25 * sin(u_time * 0.27));
  float r = min(u_resolution.x, u_resolution.y) * 0.38;
  float k = exp(-dot(p - focus, p - focus) / (r * r));
  float frame = mod(floor(u_time * 10.0), 6.0);
  float fine = hash(p + frame * 17.0) - 0.5;
  float coarse = hash(floor(p / 2.0) + frame * 7.0) - 0.5;
  float g = mix(fine * 0.05, coarse * 0.16, k);
  vec3 col = u_ground + vec3(g) * u_amount + vec3(1.0, 0.45, 0.28) * k * 0.025 * u_amount;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
