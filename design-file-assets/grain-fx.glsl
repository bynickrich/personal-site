precision highp float;

/** @resolution */
uniform vec2 u_resolution;

/** @label Content */
uniform sampler2D u_content;

/**
 * @label Amount
 * @default 0.07
 * @range 0, 0.3
 */
uniform float u_amount;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec4 c = texture2D(u_content, uv);
  if (c.a < 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }
  vec3 rgb = c.rgb / c.a;
  float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
  vec2 gp = floor(gl_FragCoord.xy * 1.8);
  float n = hash(gp) - 0.5;
  float n2 = hash(gp + 17.0) - 0.5;
  float weight = 0.45 + smoothstep(0.02, 0.35, lum) * 0.9;
  vec3 g = vec3(n) + vec3(n2 * 0.08, 0.0, -n2 * 0.08);
  rgb = clamp(rgb + g * u_amount * weight, 0.0, 1.0);
  gl_FragColor = vec4(rgb * c.a, c.a);
}
