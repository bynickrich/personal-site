precision highp float;

/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/**
 * @label Backdrop
 * @mipmap
 */
uniform sampler2D u_bg;

/**
 * @label Node Width
 * @default 1440
 */
uniform float u_nodeW;

/**
 * @label Max Blur
 * @default 10
 * @range 0, 30
 */
uniform float u_maxBlur;

/**
 * @label Warp
 * @default 1.0
 * @range 0, 6
 */
uniform float u_warp;

/**
 * @label Fade To
 * @color
 * @default #18181B
 */
uniform vec3 u_fade;

/**
 * @label Fade Amount
 * @default 0.55
 * @range 0, 1
 */
uniform float u_fadeAmt;

void main() {
  float k = u_resolution.x / u_nodeW;
  vec2 size = u_resolution / k;
  vec2 q = gl_FragCoord.xy / k;
  float t = 1.0 - q.y / size.y;
  t = clamp(t, 0.0, 1.0);
  float e = t * t * (3.0 - 2.0 * t);
  float r = u_maxBlur * e;
  float w = u_warp * e;
  vec2 off = vec2(sin((size.y - q.y) * 0.12 + u_time * 0.9 + sin(q.x * 0.01) * 1.5), 0.0) * w;
  vec2 base = q + off;
  vec3 col = vec3(0.0);
  for (int i = 0; i < 32; i++) {
    float fi = float(i);
    float rad = r * sqrt((fi + 0.5) / 32.0);
    float ang = fi * 2.39996;
    col += texture2D(u_bg, ((base + vec2(cos(ang), sin(ang)) * rad) * k) / u_resolution).rgb;
  }
  col /= 32.0;
  col = mix(col, u_fade, e * u_fadeAmt);
  gl_FragColor = vec4(col, 1.0);
}
