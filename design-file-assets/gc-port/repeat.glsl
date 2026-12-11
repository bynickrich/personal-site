precision highp float;
/** @resolution */
uniform vec2 u_resolution;
/**
 * @label Angle (CSS deg)
 * @default 90
 */
uniform float u_angle;
/**
 * @label Stop count
 * @default 2
 */
uniform float u_n;
/**
 * @label Colour 0
 * @color
 * @default #00000000
 */
uniform vec4 u_c0;
/**
 * @label Position 0 (px)
 * @default 0
 */
uniform float u_p0;
/**
 * @label Colour 1
 * @color
 * @default #00000000
 */
uniform vec4 u_c1;
/**
 * @label Position 1 (px)
 * @default 0
 */
uniform float u_p1;
/**
 * @label Colour 2
 * @color
 * @default #00000000
 */
uniform vec4 u_c2;
/**
 * @label Position 2 (px)
 * @default 0
 */
uniform float u_p2;
/**
 * @label Colour 3
 * @color
 * @default #00000000
 */
uniform vec4 u_c3;
/**
 * @label Position 3 (px)
 * @default 0
 */
uniform float u_p3;
/**
 * @label Colour 4
 * @color
 * @default #00000000
 */
uniform vec4 u_c4;
/**
 * @label Position 4 (px)
 * @default 0
 */
uniform float u_p4;
/**
 * @label Colour 5
 * @color
 * @default #00000000
 */
uniform vec4 u_c5;
/**
 * @label Position 5 (px)
 * @default 0
 */
uniform float u_p5;
/**
 * @label Colour 6
 * @color
 * @default #00000000
 */
uniform vec4 u_c6;
/**
 * @label Position 6 (px)
 * @default 0
 */
uniform float u_p6;
/**
 * @label Colour 7
 * @color
 * @default #00000000
 */
uniform vec4 u_c7;
/**
 * @label Position 7 (px)
 * @default 0
 */
uniform float u_p7;
vec4 C(int i){ if(i==0)return u_c0; if(i==1)return u_c1; if(i==2)return u_c2; if(i==3)return u_c3; if(i==4)return u_c4; if(i==5)return u_c5; if(i==6)return u_c6; return u_c7; }
float P(int i){ if(i==0)return u_p0; if(i==1)return u_p1; if(i==2)return u_p2; if(i==3)return u_p3; if(i==4)return u_p4; if(i==5)return u_p5; if(i==6)return u_p6; return u_p7; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);
  float a = radians(u_angle);
  vec2 dir = vec2(sin(a), -cos(a));
  float L = abs(u_resolution.x * sin(a)) + abs(u_resolution.y * cos(a));
  float t = dot(p - u_resolution * 0.5, dir) + L * 0.5;
  int n = int(u_n + 0.5);
  float p0 = u_p0;
  float pl = P(n - 1);
  float period = max(pl - p0, 0.0001);
  float tt = p0 + mod(t - p0, period);
  vec4 col = C(0);
  for (int i = 1; i < 8; i++) {
    if (i >= n) break;
    float a0 = P(i - 1); float a1 = P(i);
    if (tt >= a0 && tt <= a1) { float f = a1 > a0 ? (tt - a0) / (a1 - a0) : 1.0; col = mix(C(i - 1), C(i), f); }
  }
  gl_FragColor = vec4(col.rgb * col.a, col.a);
}
