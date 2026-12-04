precision highp float;

/** @resolution */
uniform vec2 u_resolution;

/**
 * @label Backdrop
 * @mipmap
 */
uniform sampler2D u_bg;

/**
 * @label Shape
 * @sdf
 */
uniform sampler2D u_sdf;

/**
 * @label Tint
 * @color
 * @default #18181B
 */
uniform vec3 u_tint;

/**
 * @label Tint Amount
 * @default 0.62
 * @range 0, 1
 */
uniform float u_tintAmt;

/**
 * @label Refraction
 * @default 18
 * @range 0, 60
 */
uniform float u_refract;

/**
 * @label Frost
 * @default 2.5
 * @range 0, 6
 */
uniform float u_frost;

vec3 frosted(vec2 uv) {
  vec2 px = u_frost * 2.0 / u_resolution;
  vec3 acc = texture2D(u_bg, uv).rgb * 0.2;
  acc += texture2D(u_bg, uv + vec2(px.x, 0.0)).rgb * 0.1;
  acc += texture2D(u_bg, uv - vec2(px.x, 0.0)).rgb * 0.1;
  acc += texture2D(u_bg, uv + vec2(0.0, px.y)).rgb * 0.1;
  acc += texture2D(u_bg, uv - vec2(0.0, px.y)).rgb * 0.1;
  acc += texture2D(u_bg, uv + px).rgb * 0.1;
  acc += texture2D(u_bg, uv - px).rgb * 0.1;
  acc += texture2D(u_bg, uv + vec2(px.x, -px.y)).rgb * 0.1;
  acc += texture2D(u_bg, uv + vec2(-px.x, px.y)).rgb * 0.1;
  return acc;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec4 s = texture2D(u_sdf, uv);
  float d = s.r;
  if (d <= 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 dir = normalize(s.gb + vec2(1e-5));
  float band = 1.0 - smoothstep(0.0, 16.0, d);
  vec2 off = dir * band * band * u_refract / u_resolution;

  float r = frosted(uv + off * 1.00).r;
  float g = frosted(uv + off * 0.82).g;
  float b = frosted(uv + off * 0.64).b;
  vec3 col = mix(vec3(r, g, b), u_tint, u_tintAmt);

  float top = smoothstep(0.0, 1.0, -dir.y);
  col += vec3(1.0) * band * band * (0.10 + 0.22 * top);

  float aa = smoothstep(0.0, 1.0, d);
  gl_FragColor = vec4(col * aa, aa);
}
