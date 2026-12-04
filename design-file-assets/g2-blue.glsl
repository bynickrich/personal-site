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

/* Blue-noise: interleaved gradient noise. Evenly spread, never clumps,
   reads as a fine, expensive matte. Steps through 6 offsets at 8fps. */
void main() {
  vec2 p = gl_FragCoord.xy;
  float step6 = mod(floor(u_time * 8.0), 6.0);
  float n = (ign(p + step6 * vec2(5.588238, 5.588238)) + ign(p.yx + vec2(31.0, 17.0) + step6 * vec2(3.1, 7.7))) * 0.5;
  float lift = fbm(p * 0.004) - 0.5;
  vec3 col = u_ground + vec3(n - 0.5) * 0.2 * u_amount + vec3(lift) * 0.04 * u_amount;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
