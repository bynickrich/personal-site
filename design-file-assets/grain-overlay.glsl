precision mediump float;

/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/**
 * @label Strength
 * @default 0.22
 * @range 0, 0.6
 */
uniform float u_strength;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float g = hash(gl_FragCoord.xy + floor(u_time * 18.0));
  float a = u_strength * g;
  gl_FragColor = vec4(vec3(g) * a, a);
}
