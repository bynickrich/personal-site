// Ember underglow for the dock. Ported verbatim from the Pencil file's
// shaders/ember-light.glsl (GLSL ES 1.00, so it runs on plain WebGL 1).
// Static: no time uniform, so DockLight draws it once instead of every frame.
precision highp float;

uniform vec2 u_resolution;
uniform vec3 u_ember;
uniform vec3 u_hot;
uniform vec3 u_deep;
uniform float u_len;
uniform float u_lineY;
uniform float u_intensity;
uniform float u_nodeW;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float prof(float d, float h, float k) {
  float t = clamp(1.0 - (d * d) / (h * h), 0.0, 1.0);
  return pow(t, k);
}

float gauss(float d, float s) {
  return exp(-(d * d) / (2.0 * s * s));
}

void main() {
  float k = u_resolution.x / u_nodeW;
  vec2 size = u_resolution / k;
  vec2 p = gl_FragCoord.xy / k;
  float dx = p.x - size.x * 0.5;
  float dy = (size.y - p.y) - size.y * u_lineY;
  float hl = u_len * 0.5;

  float core = gauss(dy, 0.75) * prof(dx, hl, 1.4);
  float bloom = gauss(dy, dy < 0.0 ? 3.5 : 5.5) * prof(dx, hl + 36.0, 1.6) * 0.5;
  float haze = gauss(dy, dy < 0.0 ? 10.0 : 20.0) * prof(dx, hl + 150.0, 2.2) * 0.2;

  vec3 hot = mix(u_ember, u_hot, prof(dx, hl * 0.7, 2.0));
  vec3 col = hot * core * 1.25 + u_ember * bloom + u_deep * haze;
  col *= u_intensity;

  float wy = smoothstep(0.0, 14.0, p.y) * smoothstep(0.0, 14.0, size.y - p.y);
  float wx = smoothstep(0.0, 20.0, p.x) * smoothstep(0.0, 20.0, size.x - p.x);
  col *= wy * wx;
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  col = max(col, 0.0);

  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(min(col, vec3(a)), a);
}
