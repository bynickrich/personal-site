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

/* Velvet: slow, deep tonal mottle (12s breathing loop) under a very fine
   static grain. The cursor lifts and warms the nap around it. */
void main() {
  vec2 p = gl_FragCoord.xy;
  float a = u_time * 6.2831853 / 12.0;
  vec2 drift = vec2(cos(a), sin(a)) * 18.0;
  float m = fbm((p + drift) * 0.0028) * 0.65 + fbm((p - drift * 0.6) * 0.009) * 0.35;
  float grain = hash(p) - 0.5;
  float lift = 0.0;
  if (length(u_mouse) > 1.0) {
    float d = distance(p, u_mouse);
    lift = exp(-d * d / 52000.0);
  }
  vec3 col = u_ground + vec3(m - 0.5) * 0.17 * u_amount + vec3(grain) * 0.06 * u_amount;
  col += vec3(1.0, 0.5, 0.3) * lift * 0.05 * u_amount;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
