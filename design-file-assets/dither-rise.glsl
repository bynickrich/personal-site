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
 * @label Ember
 * @color
 * @default #7A2814
 */
uniform vec3 u_ember;

/**
 * @label Accent
 * @color
 * @default #FF5A36
 */
uniform vec3 u_accent;

/**
 * @label Height
 * @default 0.55
 * @range 0, 1
 */
uniform float u_height;

/**
 * @label Pixel
 * @default 6
 * @range 2, 16
 */
uniform float u_pixel;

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
  vec2 uv = frag / u_resolution;
  float t = u_time * 0.25;

  float n = noise(vec2(uv.x * 7.0, uv.y * 3.0 - t)) * 0.6 + noise(vec2(uv.x * 19.0, uv.y * 9.0 - t * 2.0)) * 0.4;
  float v = (u_height - uv.y) / max(u_height, 0.001) + (n - 0.5) * 0.45;

  if (length(u_mouse) > 1.0) {
    float d = distance(frag, u_mouse);
    v -= exp(-d * d / 3600.0) * 1.2;
  }

  v = clamp(v, 0.0, 0.999);
  float lv = v * 2.0;
  float base = floor(lv);
  float idx = base + step(bayer4(cell), lv - base);

  vec3 col = u_ground;
  if (idx >= 2.0) col = u_accent;
  else if (idx >= 1.0) col = u_ember;

  gl_FragColor = vec4(col, 1.0);
}
