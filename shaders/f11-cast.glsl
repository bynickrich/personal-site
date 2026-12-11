precision highp float;

/** @resolution */
uniform vec2 u_resolution;

/**
 * @label Surface
 * @color
 * @default #D9D4CC
 */
uniform vec3 u_color;

/**
 * @label Shade
 * @color
 * @default #A9A39A
 */
uniform vec3 u_shade;

/**
 * @label Scale
 * @default 1
 * @range 0.3, 4
 */
uniform float u_scale;

/**
 * @label Depth
 * @default 0.5
 * @range 0, 1
 */
uniform float u_depth;

/**
 * @label Speckle
 * @default 0.3
 * @range 0, 1
 */
uniform float u_speckle;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.0;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 p = gl_FragCoord.xy / (220.0 * u_scale);
  float h = fbm(p);
  float hx = fbm(p + vec2(0.012, 0.0));
  float hy = fbm(p + vec2(0.0, 0.012));
  float light = ((h - hx) + (h - hy)) * 14.0;
  float tone = smoothstep(0.3, 0.75, h);
  vec3 color = mix(u_shade, u_color, mix(1.0, tone, u_depth));
  color += light * 0.12 * u_depth;
  float pit = step(0.985 - 0.02 * u_speckle, hash(floor(gl_FragCoord.xy / 2.0)));
  color -= pit * 0.07 * u_speckle;
  gl_FragColor = vec4(color, 1.0);
}
