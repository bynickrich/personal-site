precision highp float;

/** @resolution */
uniform vec2 u_resolution;

/** @label Image */
uniform sampler2D u_image;

/**
 * @label Shadows
 * @color
 * @default #10243F
 */
uniform vec3 u_dark;

/**
 * @label Highlights
 * @color
 * @default #F4E9D8
 */
uniform vec3 u_light;

/**
 * @label Contrast
 * @default 1.1
 * @range 0.5, 2
 */
uniform float u_contrast;

/**
 * @label Grain
 * @default 0.06
 * @range 0, 0.4
 */
uniform float u_grain;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec4 src = texture2D(u_image, gl_FragCoord.xy / u_resolution);
  float l = dot(src.rgb, vec3(0.299, 0.587, 0.114));
  l = clamp((l - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  vec3 color = mix(u_dark, u_light, l) + (hash(gl_FragCoord.xy) - 0.5) * u_grain;
  gl_FragColor = vec4(color, 1.0) * src.a;
}
