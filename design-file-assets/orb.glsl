precision highp float;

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
 * @default 11
 * @range 4, 32
 */
uniform float u_cell;

/**
 * @label Surface Flow
 * @default 0.35
 * @range 0, 1
 */
uniform float u_flow;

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
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(3.1, 1.7);
    a *= 0.5;
  }
  return v;
}

float surface(vec3 n, float t) {
  float c = cos(t);
  float s = sin(t);
  vec3 sp = vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z);
  vec2 sc = vec2(atan(sp.z, sp.x), asin(clamp(sp.y, -1.0, 1.0))) * 1.6;
  return fbm(sc + vec2(t * 0.6, 0.0));
}

void main() {
  float s = min(u_resolution.x, u_resolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / s;
  float R = 0.42;
  float r = length(p);
  float t = u_time * 0.18;

  if (r > R) {
    float halo = exp(-(r - R) * 16.0) * 0.28;
    gl_FragColor = vec4(u_accent * halo, halo);
    return;
  }

  vec3 n = normalize(vec3(p / R, sqrt(max(0.0, 1.0 - (r / R) * (r / R)))));

  float e = 0.04;
  float h0 = surface(n, t);
  float hx = surface(normalize(n + vec3(e, 0.0, 0.0)), t);
  float hy = surface(normalize(n + vec3(0.0, e, 0.0)), t);
  n = normalize(n - vec3(hx - h0, hy - h0, 0.0) * (u_flow * 6.0));

  vec2 m = (u_mouse - 0.5 * u_resolution) / s;
  vec2 idle = vec2(cos(u_time * 0.5), sin(u_time * 0.5) * 0.6 + 0.3) * 0.5;
  vec2 lp = length(u_mouse) > 1.0 ? m * 2.2 : idle;
  vec3 l = normalize(vec3(lp, 0.75));

  float diff = max(dot(n, l), 0.0);
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);
  float rim = pow(1.0 - n.z, 2.2);
  float lum = clamp(diff * 0.85 + spec * 0.7 + 0.06, 0.0, 1.0);

  float a = 0.7854;
  mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec2 g = rot * gl_FragCoord.xy / u_cell;
  vec2 c = fract(g) - 0.5;
  float rad = 0.06 + 0.5 * sqrt(lum);
  float aa = 1.5 / u_cell;
  float dotMask = smoothstep(rad + aa, rad - aa, length(c));

  vec3 dotCol = mix(u_accent, u_ink, smoothstep(0.35, 0.95, lum));
  vec3 under = u_accent * (rim * 0.35 + 0.04);
  vec3 col = mix(under, dotCol, dotMask);

  float edge = smoothstep(R, R - 0.004, r);
  float alpha = edge * max(dotMask, rim * 0.6 + 0.08);
  gl_FragColor = vec4(col * alpha, alpha);
}
