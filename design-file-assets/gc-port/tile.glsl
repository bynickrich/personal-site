precision mediump float;
/** @resolution */
uniform vec2 u_resolution;
/** @label Tile */
uniform sampler2D u_tile;
/**
 * @label Tile size
 * @default 256
 * @range 8, 1024
 */
uniform float u_size;
void main(){
  vec4 c = texture2D(u_tile, fract(gl_FragCoord.xy / u_size));
  gl_FragColor = c; // textures arrive premultiplied
}
