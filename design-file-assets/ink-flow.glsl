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
 * @label Deep
 * @color
 * @default #2A130D
 */
uniform vec3 u_deep;

/**
 * @label Mid
 * @color
 * @default #7A2814
 */
uniform vec3 u_mid;

/**
 * @label Accent
 * @color
 * @default #FF5A36
 */
uniform vec3 u_accent;

/**
 * @label Intensity
 * @default 1.0
 * @range 0, 2
 */
uniform float u_intensity;

/**
 * @label Dither Pixel
 * @default 3
 * @range 1, 8
 */
uniform float u_pixel;

/**
 * @label Speed
 * @default 1.0
 * @range 0, 3
 */
uniform float u_speed;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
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
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float bayer2(vec2 a) {
  a = floor(a);
  return fract(dot(a, vec2(0.5, a.y * 0.75)));
}

float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / u_pixel);
  vec2 frag = (cell + 0.5) * u_pixel;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 uv = frag / u_resolution.y;
  float t = u_time * 0.045 * u_speed;

  vec2 p = uv * 1.7;

  if (length(u_mouse) > 1.0) {
    vec2 m = u_mouse / u_resolution.y * 1.7;
    vec2 d = p - m;
    float infl = exp(-dot(d, d) * 5.0);
    p += normalize(d + 1e-4) * infl * 0.22;
  }

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 4.0 * q + vec2(1.7, 9.2) + 0.7 * t),
                fbm(p + 4.0 * q + vec2(8.3, 2.8) - 0.5 * t));
  float f = fbm(p + 3.5 * r);

  float xn = uv.x / aspect;
  float region = smoothstep(0.15, 0.95, xn) * 0.85 + 0.15;
  region *= smoothstep(1.15, 0.2, uv.y) * 0.6 + 0.4;

  float v = (f * f * 1.7 + 0.35 * length(q) * r.x) * region * u_intensity;
  v = clamp(v, 0.0, 0.999);

  float lv = v * 3.0;
  float base = floor(lv);
  float fr = lv - base;
  float idx = base + step(bayer4(cell), fr);

  vec3 col = u_ground;
  if (idx >= 3.0) col = u_accent;
  else if (idx >= 2.0) col = u_mid;
  else if (idx >= 1.0) col = u_deep;

  vec2 vuv = gl_FragCoord.xy / u_resolution - 0.5;
  col *= 1.0 - dot(vuv, vuv) * 0.55;

  float g = hash(gl_FragCoord.xy + floor(u_time * 24.0));
  col += (g - 0.5) * 0.035;

  gl_FragColor = vec4(col, 1.0);
}
