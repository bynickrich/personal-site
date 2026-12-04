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
 * @default 900
 */
uniform float u_nodeW;

/**
 * @label Line Position
 * @default 0.7
 * @range 0, 1
 */
uniform float u_lineY;

/**
 * @label Bar Length
 * @default 230
 * @range 40, 900
 */
uniform float u_barLen;

/**
 * @label Max Blur
 * @default 8
 * @range 0, 30
 */
uniform float u_maxBlur;

/**
 * @label Reach Above
 * @default 90
 * @range 10, 300
 */
uniform float u_reachUp;

/**
 * @label Reach Below
 * @default 50
 * @range 10, 200
 */
uniform float u_reachDown;

/**
 * @label Reach Sideways
 * @default 220
 * @range 10, 600
 */
uniform float u_reachX;

/**
 * @label Heat Warp
 * @default 1.2
 * @range 0, 6
 */
uniform float u_warp;

/**
 * @label Ember Tint
 * @color
 * @default #FF5A36
 */
uniform vec3 u_tint;

/**
 * @label Tint Amount
 * @default 0.05
 * @range 0, 0.5
 */
uniform float u_tintAmt;

void main() {
  float k = u_resolution.x / u_nodeW;
  vec2 size = u_resolution / k;
  vec2 q = gl_FragCoord.xy / k;
  float qy = size.y - q.y;

  float dy = qy - size.y * u_lineY;
  float tv = dy < 0.0 ? 1.0 - smoothstep(0.0, u_reachUp, -dy) : 1.0 - smoothstep(0.0, u_reachDown, dy);
  float ax = abs(q.x - size.x * 0.5);
  float th = 1.0 - smoothstep(u_barLen * 0.5, u_barLen * 0.5 + u_reachX, ax);
  float t = tv * th;
  t = t * t * (3.0 - 2.0 * t);

  float r = u_maxBlur * t;
  float w = u_warp * t;
  float phase = u_time * 1.1;
  vec2 off = vec2(
    sin(qy * 0.11 + phase + sin(q.x * 0.012 + phase * 0.6) * 1.4),
    sin(q.x * 0.03 - phase * 0.8) * 0.35
  ) * w;
  vec2 base = q + off;

  vec3 col = vec3(0.0);
  for (int i = 0; i < 32; i++) {
    float fi = float(i);
    float rad = r * sqrt((fi + 0.5) / 32.0);
    float ang = fi * 2.39996;
    vec2 o = vec2(cos(ang), sin(ang)) * rad;
    col += texture2D(u_bg, ((base + o) * k) / u_resolution).rgb;
  }
  col /= 32.0;
  col += u_tint * t * u_tintAmt;
  gl_FragColor = vec4(col, 1.0);
}
