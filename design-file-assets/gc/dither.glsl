precision mediump float;
/** @resolution */
uniform vec2 u_resolution;
/**
 * @label Ink
 * @color
 * @default #EAE6DE
 */
uniform vec3 u_ink;
/**
 * @label Ground
 * @color
 * @default #18181B
 */
uniform vec3 u_ground;
/**
 * @label Pixel size
 * @default 3
 * @range 1, 12
 */
uniform float u_px;
/**
 * @label Start
 * @default 0.0
 * @range 0, 1
 */
uniform float u_start;
/**
 * @label End
 * @default 1.0
 * @range 0, 1
 */
uniform float u_end;
/**
 * @label Peak density
 * @default 0.85
 * @range 0, 1
 */
uniform float u_peak;
float bayer(vec2 p){ vec2 q=mod(p,4.0); float x=q.x, y=q.y;
 float m = (y<1.0) ? ((x<1.0)?0.0:(x<2.0)?8.0:(x<3.0)?2.0:10.0)
 : (y<2.0) ? ((x<1.0)?12.0:(x<2.0)?4.0:(x<3.0)?14.0:6.0)
 : (y<3.0) ? ((x<1.0)?3.0:(x<2.0)?11.0:(x<3.0)?1.0:9.0)
 : ((x<1.0)?15.0:(x<2.0)?7.0:(x<3.0)?13.0:5.0);
 return (m+0.5)/16.0; }
void main(){ vec2 cell=floor(gl_FragCoord.xy/u_px); vec2 uv=(cell*u_px)/u_resolution;
 float t=clamp((uv.x-u_start)/max(u_end-u_start,0.001),0.0,1.0)*u_peak;
 float on=step(bayer(cell),t);
 gl_FragColor=vec4(mix(u_ground,u_ink,on),1.0); }