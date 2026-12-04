precision mediump float;

/** @resolution */
uniform vec2 u_resolution;

/** @time */
uniform float u_time;

/** @mouse */
uniform vec2 u_mouse;

/**
 * @label Paper Blue
 * @color
 * @default #0B2A4A
 */
uniform vec3 u_ground;

/**
 * @label Line
 * @color
 * @default #9CC4F0
 */
uniform vec3 u_line;

/**
 * @label Minor Grid
 * @default 24
 * @range 8, 64
 */
uniform float u_minor;

float gridLine(vec2 p, float size, float w) {
  vec2 g = abs(fract(p / size - 0.5) - 0.5) * size;
  return 1.0 - smoothstep(0.0, w, min(g.x, g.y));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float minor = gridLine(frag, u_minor, 1.0);
  float major = gridLine(frag, u_minor * 5.0, 1.2);

  vec3 col = u_ground;
  col += u_line * minor * 0.07;
  col += u_line * major * 0.16;

  vec2 m = u_mouse;
  if (length(m) > 0.5) {
    float cx = 1.0 - smoothstep(0.0, 1.2, abs(frag.x - m.x));
    float cy = 1.0 - smoothstep(0.0, 1.2, abs(frag.y - m.y));
    float ring = 1.0 - smoothstep(0.0, 1.5, abs(distance(frag, m) - 36.0));
    col += u_line * (cx + cy) * 0.28 + u_line * ring * 0.5;
  } else {
    float sweep = 1.0 - smoothstep(0.0, 1.5, abs(frag.x - mod(u_time * 120.0, u_resolution.x)));
    col += u_line * sweep * 0.18;
  }

  vec2 uv = frag / u_resolution;
  col *= 0.8 + 0.2 * smoothstep(1.1, 0.2, length(uv - 0.5));

  gl_FragColor = vec4(col, 1.0);
}
