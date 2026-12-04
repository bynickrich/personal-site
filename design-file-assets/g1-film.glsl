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

/* Film: 8-frame loop at 12fps. Two octaves of gaussian-ish grain
   (sum of 4 hashes), slightly clumped, warmer in the mids. */
void main() {
  vec2 p = gl_FragCoord.xy;
  float frame = mod(floor(u_time * 12.0), 8.0);
  vec2 o = vec2(frame * 37.0, frame * 91.0);
  float g1 = (hash(p + o) + hash(p + o + 13.1) + hash(p + o + 27.7) + hash(p + o + 41.3)) * 0.25;
  vec2 q = floor(p / 2.0);
  float g2 = (hash(q + o) + hash(q + o + 5.5) + hash(q + o + 9.9) + hash(q + o + 17.2)) * 0.25;
  float g = (g1 * 0.6 + g2 * 0.4) - 0.5;
  vec3 col = u_ground + vec3(1.0, 0.97, 0.92) * g * 0.26 * u_amount;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
